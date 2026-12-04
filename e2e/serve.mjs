// Tiny static server for the exported site (out/), mapping /page to /page.html like Cloudflare Pages.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve("out");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".pdf": "application/pdf", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".ttf": "font/ttf", ".txt": "text/plain" };

http
  .createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const base = path.join(root, urlPath);
    if (!base.startsWith(root)) return res.writeHead(403).end(); // no path traversal
    const file = [base, base + ".html", path.join(base, "index.html")].find(
      (f) => fs.existsSync(f) && fs.statSync(f).isFile()
    );
    if (!file) return res.writeHead(404).end("Not found");
    res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(process.env.PORT ?? 4173));
