const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(root, f), "utf8");
execFileSync(process.execPath, [path.join(root, "tools/build-extension.mjs")]);

test("every package has the userscript version and code without its header", () => {
  const source = read("babis-v-rohliku.user.js");
  const version = source.match(/@version\s+(\S+)/)[1];
  for (const t of ["chrome", "firefox", "safari"]) {
    assert.equal(JSON.parse(read(`dist/${t}/manifest.json`)).version, version);
    const code = read(`dist/${t}/content.js`);
    assert.ok(!code.includes("==UserScript=="));
    assert.ok(source.endsWith(code));
  }
});

test("the extension asks for no permissions beyond rohlik.cz", () => {
  const m = JSON.parse(read("dist/chrome/manifest.json"));
  assert.equal(m.permissions, undefined);
  assert.deepEqual(m.content_scripts[0].matches, ["https://www.rohlik.cz/*"]);
});

test("the old Babišovo copy matches the userscript", () => {
  assert.equal(read("babisovo.user.js"), read("babis-v-rohliku.user.js"));
});
