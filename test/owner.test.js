const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "..", "babisovo.user.js"), "utf8");
const owner = new Function(`${source.match(/const BRANDS = [\s\S]*?\n  };/)[0]}
${source.match(/const norm = .*/)[0]}
${source.match(/function owner[\s\S]*?\n  }/)[0]}
return owner;`)();

test("recognises Agrofert brands as Rohlik spells them", () => {
  assert.equal(owner("Kostelecke uzeniny", "Minutkový steak z pečeně"), "Kostelecké uzeniny");
  assert.equal(owner("Vodňanské kuře", "Smažené kuřecí nugetky Safari"), "Vodňanská drůbež");
  assert.equal(owner("Tatra", "Tatra Salko"), "Mlékárna Hlinsko");
  assert.equal(owner("Florian", "Olma Florian smetanový jogurt"), "Olma");
  assert.equal(owner("Odkolek", "Odkolek Chléb Šumava"), "United Bakeries");
});

test("ignores similarly named and unrelated brands", () => {
  for (const b of ["Tatry Line", "Tatratea", "Hame", "Miil", "Dacello", "Český toust", "constructor"]) {
    assert.equal(owner(b, "Tatra něco"), null, b);
  }
});

test("falls back to the start of the name only when the brand is missing", () => {
  assert.equal(owner(null, "Penam Chléb gurmán"), "Penam");
  assert.equal(owner("-", "Olma BIO jogurt"), "Olma");
  assert.equal(owner("", "Olmatex utěrka"), null);
  assert.equal(owner("", "Čokoláda Tatra"), null);
});

test("reads the product id from product and cart links", () => {
  const idFrom = new Function(`${source.match(/const idFrom = .*/)[0]} return idFrom;`)();
  assert.equal(idFrom("/1482960-olma-greek?source=x"), "1482960");
  assert.equal(idFrom("/objednavka/prehled-kosiku?productPopup=1482960-olma-greek&source=x"), "1482960");
  assert.equal(idFrom("/objednavka/prehled-kosiku"), undefined);
});
