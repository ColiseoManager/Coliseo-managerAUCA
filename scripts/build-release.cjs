// Prepara archivos locales; no despliega ni ejecuta SQL.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
if (process.env.COLISEO_RELEASE_AUTHORIZED !== "v33-reviewed")
  throw Error("Falta habilitación explícita del build real. No autoriza desplegar.");
if (process.env.COLISEO_RELEASE_OUTPUT)
  throw Error("El build real utiliza exclusivamente dist para evitar destinos inseguros.");
const root = path.resolve(__dirname, "..");
const sdk = require("./browser-sdk.cjs");
const files = [
  "index.html", "menu-qr.html", "js/management.js", "js/features.js", "js/team.js", "js/reports.js",
  "manifest.webmanifest", "sw.js", "icons/icon.svg",
];
const sources = files.map((file) => [file, fs.readFileSync(path.join(root, file), "utf8")]);
for (const [file, content] of sources) {
  if (/preview\/|preview-local-only|prueba\.invalid|PGlite|seed\.sql|service_role|sb_secret_/.test(content))
    throw Error(`Contenido de prueba o credencial privada en ${file}`);
}
if (!sources[0][1].includes("https://vrxkxfsysfnlcuxdsxfx.supabase.co"))
  throw Error("Proyecto Supabase real inesperado");
for (const [file, content] of sources.filter(([file]) => file.endsWith(".html"))) {
  if (!content.includes('/vendor/supabase-js.js') || /cdn\.jsdelivr\.net/.test(content))
    throw Error(`SDK externo o sin fijar en ${file}`);
}
const scope = { window: {}, document: { addEventListener() {} }, alert() {} };
vm.runInNewContext(sources.find(([file]) => file === "js/features.js")[1], scope);
if (scope.window.ColiseoFeatures.enabled("preparation") || scope.window.ColiseoFeatures.enabled("qr") || scope.window.ColiseoFeatures.enabled("mixedPayments"))
  throw Error("El perfil V33 conservador mantiene Cocina/Barra, QR y nuevos pagos mixtos deshabilitados hasta cerrar su aceptación operativa.");
require("./build-output.cjs")(root, ".release-build-", (staging) => {
  for (const [file, content] of sources) {
    const dest = path.join(staging, file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, content);
  }
  const target = path.join(staging, sdk.target);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(sdk.source, target);
});
console.log(`Artefacto V33 preparado: ${files.length + 1} archivos, SDK ${sdk.version} local, Cocina/Barra, QR y nuevos pagos mixtos deshabilitados. Sin publicación ni SQL.`);
