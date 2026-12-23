// Verifica el SDK real y el alcance V33 sin permitir conexiones externas.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ["--no-sandbox"] });
  try {
    for (const missingFeatures of [false, true]) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
      const external = [], errors = [];
      await context.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== "http://coliseo.test") { external.push(url.origin); return route.abort(); }
        if (missingFeatures && url.pathname === "/js/features.js") return route.abort();
        const file = url.pathname === "/vendor/supabase-js.js" ? require("../scripts/browser-sdk.cjs").source
          : path.join(root, url.pathname === "/" ? "index.html" : url.pathname.slice(1));
        if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });
        return route.fulfill({ contentType: file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "application/javascript" : "text/plain", body: fs.readFileSync(file) });
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("dialog", (dialog) => dialog.accept());
      await page.goto("http://coliseo.test/");
      await page.waitForFunction(() => document.querySelector("#login").classList.contains("on"));
      for (const feature of ["qr", "preparation"])
        assert.equal(await page.locator(`[data-feature="${feature}"]`).isVisible(), false);
      const calls = await page.evaluate(async () => {
        me = { role: "admin", active: true };
        let calls = 0;
        const original = { from: db.from, rpc: db.rpc };
        db.from = db.rpc = () => { calls++; throw Error("Una función deshabilitada consultó la base"); };
        try {
          await prepOpenV35("kitchen"); await prepRefreshV35();
          await prepAdvanceV35("id", "ready"); await prepConfigV35();
          await prepSaveRouteV35("id", "bar"); await prepSaveThresholdV35("bar");
          await qrManageOpen(); await qrGenerateCode(); await qrManageRefresh(); await qrReview("id", false, null);
        } finally { Object.assign(db, original); }
        return calls;
      });
      assert.equal(calls, 0);
      for (const role of ["kitchen", "bar", "unknown"]) {
        await page.evaluate(async (role) => {
          const original = db.from;
          db.from = () => ({ select() { return this; }, eq() { return this; }, maybeSingle: async () => ({ data: { role, active: true }, error: null }) });
          try { await route({ id: "local-test" }); } finally { db.from = original; }
        }, role);
        assert.equal(await page.locator(".screen.on").getAttribute("id"), "login");
        assert.equal(await page.evaluate(() => me), null);
      }
      await page.goto("http://coliseo.test/menu-qr.html");
      await page.getByText("Estará disponible próximamente.", { exact: false }).waitFor();
      assert.equal(await page.locator("input, button").count(), 0);
      assert.deepEqual(external, []);
      assert.deepEqual(errors, []);
      await context.close();
    }
    console.log("PASS: SDK real, alcance V33 móvil, Cocina/Barra y QR sin llamadas a base, roles no habilitados rechazados y configuración ausente segura.");
  } finally { await browser.close(); }
})().catch((e) => { console.error(e); process.exitCode = 1; });
