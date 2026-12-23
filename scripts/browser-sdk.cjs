const fs = require("node:fs");
const path = require("node:path");
const expected = require("../package.json").dependencies["@supabase/supabase-js"];
const metadata = require.resolve("@supabase/supabase-js/package.json");
if (!/^\d+\.\d+\.\d+$/.test(expected) || require(metadata).version !== expected)
  throw Error("Supabase SDK debe estar fijado a una versión exacta del lockfile.");
module.exports = {
  version: expected,
  source: path.join(path.dirname(metadata), "dist/umd/supabase.js"),
  target: "vendor/supabase-js.js",
  read: () => fs.readFileSync(path.join(path.dirname(metadata), "dist/umd/supabase.js")),
};
