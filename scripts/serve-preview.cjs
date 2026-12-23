const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../dist");
const headers = require("../vercel.preview.json").headers[0].headers;
function startServer(port = Number(process.env.PORT || 4174)) {
  return http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { res.writeHead(400); return res.end("Ruta inválida"); }
    const file = path.resolve(
      root,
      "." + (pathname === "/" ? "/index.html" : pathname),
    );
    if (!file.startsWith(root + path.sep)) {
      res.writeHead(403);
      return res.end();
    }
    for (const h of headers) res.setHeader(h.key, h.value);
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html",
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".wasm": "application/wasm",
        ".css": "text/css",
        ".sql": "text/plain",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
      }[path.extname(file)] || "application/octet-stream",
    );
    fs.readFile(file, (e, data) => {
      res.writeHead(e ? 404 : 200);
      res.end(e ? "No encontrado" : data);
    });
  })
  .listen(port, "127.0.0.1");
}
module.exports = { startServer };
if (require.main === module)
  startServer().on("listening", () => console.log("Vista previa local con la misma CSP de Vercel."));
