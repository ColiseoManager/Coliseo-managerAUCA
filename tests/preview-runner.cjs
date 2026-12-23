const { spawnSync, execFile } = require("node:child_process");
const { promisify } = require("node:util");
const { once } = require("node:events");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
(async () => {
  const build = spawnSync(process.execPath, ["scripts/build-preview.cjs"], {
    cwd: root, env: { ...process.env, VERCEL_ENV: "preview" }, stdio: "inherit",
  });
  if (build.status !== 0) throw Error("Falló el build aislado.");
  const server = require("../scripts/serve-preview.cjs").startServer(0);
  try {
    await once(server, "listening");
    const { stdout, stderr } = await promisify(execFile)(process.execPath, ["tests/preview.cjs"], {
      cwd: root, timeout: 180000,
      env: { ...process.env, BASE_URL: `http://127.0.0.1:${server.address().port}/` },
    });
    process.stdout.write(stdout);
    process.stderr.write(stderr);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
})().catch((e) => { console.error(e.stderr || e.message); process.exitCode = 1; });
