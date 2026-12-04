// Tiny static server for the exported site (out/), mapping /page to /page.html like Cloudflare,
// and applying out/_headers the way Cloudflare does, so tests run under the real security policy.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".pdf": "application/pdf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

// _headers: a path pattern line (with * wildcards), then indented "Name: value" lines
const headerRules = [];
const headersFile = path.join(root, "_headers");
if (fs.existsSync(headersFile)) {
  for (const line of fs.readFileSync(headersFile, "utf8").split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      const escaped = line.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&");
      headerRules.push({ pattern: new RegExp("^" + escaped.replace(/\*/g, ".*") + "$"), headers: {} });
    } else if (headerRules.length) {
      const i = line.indexOf(":");
      headerRules[headerRules.length - 1].headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
}
const headersFor = (urlPath) =>
  Object.assign({}, ...headerRules.filter((r) => r.pattern.test(urlPath)).map((r) => r.headers));

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const base = path.join(root, urlPath);
    if (!base.startsWith(root)) return res.writeHead(403).end(); // no path traversal
    const file = [base, base + ".html", path.join(base, "index.html")].find(
      (f) => fs.existsSync(f) && fs.statSync(f).isFile()
    );
    if (!file) {
      const notFound = path.join(root, "404.html");
      res.writeHead(404, { ...headersFor(urlPath), "Content-Type": "text/html" });
      return res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not found");
    }
    res.writeHead(200, {
      ...headersFor(urlPath),
      "Content-Type": types[path.extname(file)] ?? "application/octet-stream",
    });
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(process.env.PORT ?? 4173));
