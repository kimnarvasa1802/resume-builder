/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export: the app runs fully in the browser, hosted on Cloudflare Pages
  output: "export",
  // No image optimization server on a static host; serve images as-is
  images: { unoptimized: true },
};

module.exports = nextConfig;
