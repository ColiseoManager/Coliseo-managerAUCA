const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const os = require("node:os");
const { spawnSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const build = (script, env = {}) => spawnSync(process.execPath, [script], {
  cwd: root, env: { ...process.env, COLISEO_RELEASE_OUTPUT: "", ...env }, encoding: "utf8",
});
const release = (env = {}) => build("scripts/build-release.cjs", { COLISEO_RELEASE_AUTHORIZED: "v33-reviewed", ...env });
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, "must-survive.txt"), "conservar si se rechaza el build");
assert.notEqual(release({ COLISEO_RELEASE_AUTHORIZED: "" }).status, 0);
assert.notEqual(release({ COLISEO_RELEASE_OUTPUT: "/tmp/invalid" }).status, 0);
assert.ok(fs.existsSync(path.join(dist, "must-survive.txt")));
fs.mkdirSync(path.join(dist, "preview/vendor"), { recursive: true });
fs.writeFileSync(path.join(dist, "preview/vendor/fake.js"), "ficticio");
fs.writeFileSync(path.join(dist, "seed.sql"), "ficticio");
let result = release();
assert.equal(result.status, 0, result.stderr);
const walk = (dir, prefix = "") => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const name = prefix + entry.name;
  assert.equal(entry.isSymbolicLink(), false);
  return entry.isDirectory() ? walk(path.join(dir, entry.name), name + "/") : [name];
});
const sourceFiles = ["index.html", "menu-qr.html", "js/management.js", "js/features.js", "js/team.js", "js/reports.js", "manifest.webmanifest", "sw.js", "icons/icon.svg"];
assert.deepEqual(walk(dist).sort(), [...sourceFiles, "vendor/supabase-js.js"].sort());
for (const file of sourceFiles) {
  const content = fs.readFileSync(path.join(dist, file), "utf8");
  assert.equal(content, fs.readFileSync(path.join(root, file), "utf8"));
  assert.doesNotMatch(content, /preview-local-only|prueba\.invalid|sb_secret_|service_role/);
  if (file.endsWith(".html")) {
    assert.doesNotMatch(content, /https:\/\/cdn\.jsdelivr\.net/);
    assert.match(content, /src="\/vendor\/supabase-js\.js"/);
    for (const [, script] of content.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)) new vm.Script(script);
  }
}
assert.deepEqual(fs.readFileSync(path.join(dist, "vendor/supabase-js.js")), require("../scripts/browser-sdk.cjs").read());
const featureScope = { window: {}, document: { addEventListener() {} }, alert() {} };
vm.runInNewContext(fs.readFileSync(path.join(dist, "js/features.js"), "utf8"), featureScope);
assert.equal(featureScope.window.ColiseoFeatures.enabled("qr"), false);
assert.equal(featureScope.window.ColiseoFeatures.enabled("preparation"), false);
assert.equal(featureScope.window.ColiseoFeatures.enabled("mixedPayments"), false);
const config = require("../vercel.release.json");
assert.deepEqual(require("../vercel.json"), config);
assert.equal(config.git.deploymentEnabled, false);
assert.equal(config.buildCommand, "npm run build:release");
assert.equal(config.outputDirectory, "dist");
const csp = config.headers[0].headers.find((h) => h.key === "Content-Security-Policy").value;
assert.match(csp, /connect-src 'self' https:\/\/vrxkxfsysfnlcuxdsxfx.supabase.co wss:\/\/vrxkxfsysfnlcuxdsxfx.supabase.co;/);
assert.doesNotMatch(csp, /cdn\.jsdelivr/);
const manifest = JSON.parse(fs.readFileSync(path.join(dist, "manifest.webmanifest"), "utf8"));
for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(dist, icon.src.slice(1))));
// La demo construida después de release debe eliminar menú, worker y SDK reales.
assert.notEqual(build("scripts/build-preview.cjs", { VERCEL_ENV: "production" }).status, 0);
result = build("scripts/build-preview.cjs", { VERCEL_ENV: "preview" });
assert.equal(result.status, 0, result.stderr);
assert.equal(fs.existsSync(path.join(dist, "menu-qr.html")), false);
assert.equal(fs.existsSync(path.join(dist, "sw.js")), false);
assert.equal(fs.existsSync(path.join(dist, "vendor")), false);
const demo = fs.readFileSync(path.join(dist, "index.html"), "utf8");
assert.doesNotMatch(demo, /supabase\.co|sb_publishable_|vendor\/supabase-js/);
assert.match(demo, /preview\/bootstrap\.js/);
assert.equal(release().status, 0);
// Un enlace dist nunca debe permitir borrar otro directorio.
const target = fs.mkdtempSync(path.join(os.tmpdir(), "coliseo-release-test-"));
const saved = fs.mkdtempSync(path.join(root, ".release-test-"));
fs.rmdirSync(saved);
fs.renameSync(dist, saved);
try {
  fs.writeFileSync(path.join(target, "keep.txt"), "intacto");
  fs.symlinkSync(target, dist, "dir");
  assert.notEqual(release().status, 0);
  assert.equal(fs.readFileSync(path.join(target, "keep.txt"), "utf8"), "intacto");
} finally {
  if (fs.lstatSync(dist).isSymbolicLink()) fs.unlinkSync(dist);
  fs.renameSync(saved, dist);
  fs.rmSync(target, { recursive: true, force: true });
}
console.log("PASS: build protegido, diez archivos auditados, SDK local exacto, sintaxis HTML/JS, PWA, alcance V33, sin residuos demo/release y sin seguir enlaces dist.");
