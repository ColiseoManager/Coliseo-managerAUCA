const fs = require("node:fs");
const path = require("node:path");
// Ambos builds sustituyen dist completo para impedir residuos entre demo/release.
module.exports = function buildOutput(root, prefix, populate) {
  const out = path.join(root, "dist");
  if (fs.existsSync(out) && fs.lstatSync(out).isSymbolicLink())
    throw Error("dist no puede ser un enlace simbólico");
  const staging = fs.mkdtempSync(path.join(root, prefix));
  try {
    populate(staging);
    fs.rmSync(out, { recursive: true, force: true });
    fs.renameSync(staging, out);
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
};
