const fs = require("node:fs");
const path = require("node:path");
const { createSQL } = require("./test-schema.cjs");
if (process.env.VERCEL_ENV === "production")
  throw Error("Esta rama es solo de prueba: no se permite un despliegue definitivo.");
const root = path.resolve(__dirname, "..");
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const sdkTag = '<script src="/vendor/supabase-js.js"></script>';
if (!html.includes(sdkTag)) throw Error("No se encontró el SDK que debe sustituirse para aislar la demo.");
html = html.replace(sdkTag, '<script src="/preview/bootstrap.js"></script>')
  .replace(/const SB_URL="[^"]+";/, 'const SB_URL="https://prueba.invalid";')
  .replace(/const SB_KEY="[^"]+";/, 'const SB_KEY="preview-local-only";')
  .replace(/<title>[^<]*<\/title>/, "<title>Coliseo Manager · Prueba segura</title>")
  .replace("</head>", '<link rel="stylesheet" href="/preview/preview.css"></head>');
if (/supabase\.co|sb_publishable_|cdn\.jsdelivr\.net/.test(html))
  throw Error("La demo conserva un destino o SDK remoto; detener build.");
require("./build-output.cjs")(root, ".preview-build-", (out) => {
  fs.cpSync(path.join(root, "js"), path.join(out, "js"), { recursive: true });
  fs.cpSync(path.join(root, "preview"), path.join(out, "preview"), { recursive: true });
  const lib = path.dirname(require.resolve("@electric-sql/pglite"));
  fs.mkdirSync(path.join(out, "preview/vendor"), { recursive: true });
  for (const f of fs.readdirSync(lib).filter((f) => f.endsWith(".js") || f === "pglite.wasm" || f === "pglite.data"))
    fs.copyFileSync(path.join(lib, f), path.join(out, "preview/vendor", f));
  fs.writeFileSync(path.join(out, "preview/schema.sql"), createSQL());
  fs.writeFileSync(path.join(out, "index.html"), html);
});
console.log("Vista previa creada: PostgreSQL en el navegador y datos ficticios; sin conexión a Supabase real ni residuos de release.");
