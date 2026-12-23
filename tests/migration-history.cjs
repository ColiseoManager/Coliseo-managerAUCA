const fs = require("node:fs"),
  path = require("node:path"),
  crypto = require("node:crypto"),
  assert = require("node:assert/strict");
const history = require("../docs/migration-history.json");
const dir = path.join(__dirname, "../supabase/migrations");
for (const m of history.remote_migrations) {
  const file = path.join(dir, m.version + "_" + m.name + ".sql");
  assert.equal(
    crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex"),
    m.sql_sha256,
    "El histórico debe ser idéntico al remoto",
  );
}
const pending = fs
  .readdirSync(dir)
  .filter(
    (n) =>
      n.endsWith(".sql") &&
      !history.remote_migrations.some(
        (m) => n === m.version + "_" + m.name + ".sql",
      ),
  );
assert.equal(pending.length, 2);
const security = pending.find((f) => f === history.security_applied.local_file);
assert.ok(security);
assert.equal(
  crypto
    .createHash("sha256")
    .update(fs.readFileSync(path.join(dir, security)))
    .digest("hex"),
  history.security_applied.sql_sha256,
);
pending.splice(pending.indexOf(security), 1);
assert.match(pending[0], /_coliseo_operational_safety_v33.sql$/);
assert.equal(pending[0], history.v33_applied.local_file);
assert.equal(
  crypto
    .createHash("sha256")
    .update(fs.readFileSync(path.join(dir, pending[0])))
    .digest("hex"),
  history.v33_applied.sql_sha256,
);
assert.equal(history.v33_applied.remote_version, "20261017052418");
const before = fs.readFileSync(path.join(dir, history.v33_applied.local_file));
const generation = require("node:child_process").spawnSync(process.execPath, ["scripts/prepare-migration.cjs"], { cwd: path.join(__dirname, ".."), encoding: "utf8" });
assert.notEqual(generation.status, 0, "No regenerar una migración aplicada");
assert.match(generation.stderr, /No regenerar/);
assert.deepEqual(fs.readFileSync(path.join(dir, history.v33_applied.local_file)), before);
console.log(
  "PASS: cotejo local de 15 originales, V33 y refuerzo de seguridad contra el manifiesto; correspondencia de versiones documentada. No consulta Supabase remoto.",
);
