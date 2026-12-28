![Babiš v Rohlíku označí na Rohlíku značky Agrofertu](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/banner.png?v=4)

# Babiš v Rohlíku

Doplněk do prohlížeče, který na [Rohlíku](https://www.rohlik.cz) označí výrobky firem z holdingu Agrofert. Štítek s názvem firmy je ve výpisech, v detailu i v košíku a nic nezakrývá. Nad výpisem jde označené výrobky skrýt. V menu účtu na Rohlíku (bez přihlášení pod vlaječkou) přibude řádek **Babiš v Rohlíku** s volbami Označit, Skrýt a Vypnout.

**Web s návodem krok za krokem: [babisvrohliku.cz](https://babisvrohliku.cz/)**

## Jak to vypadá

**Ve výpisu** má každý označený výrobek štítek s firmou:

![Výpis se štítky](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/vypis.png)

**Po kliknutí na Skrýt** zůstane jen zbytek. Volba se pamatuje:

![Výpis se skrytými výrobky](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/skryto.png)

**V detailu** je firma vidět i tam, kde ji název výrobku neprozradí:

![Detail výrobku](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/detail.png)

**V košíku** je poslední šance si to rozmyslet:

![Košík](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/kosik.png)

**Na mobilu:**

<img src="https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/mobil.png" width="320" alt="Výpis na mobilu">

## Instalace

**Chrome, Edge a Brave:** přidej si rozšíření z [Chrome Web Store](https://chromewebstore.google.com/detail/lpfhibagabmhnbieekiocgknkngfjbpp).

**Firefox** (140 a novější): přidej si rozšíření z [Doplňků Firefoxu](https://addons.mozilla.org/firefox/addon/babisvrohliku/).

**iPhone a iPad** (iOS 17 a novější): stáhni si [Babiš v Rohlíku 2.0](https://apps.apple.com/cz/app/id6851156719) z App Storu a zapni ho v Nastavení → Aplikace → Safari → Rozšíření.

**Safari na Macu** (zatím jako skript):

1. Nainstaluj správce userscriptů [Userscripts](https://apps.apple.com/app/userscripts/id1463298887).
2. Otevři [babis-v-rohliku.user.js](https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/babis-v-rohliku.user.js) a potvrď instalaci.

## Jak to pozná

Podle značky, kterou u produktu uvádí Rohlík. Seznam značek je v `BRANDS` v `babis-v-rohliku.user.js`, firmy jsou ověřené proti konsolidované výroční zprávě Agrofertu za rok 2025.

**Výrobek bez štítku nemusí být mimo Agrofert.** U privátních značek (Dacello, Yutto, Rohlík Delikatesy…) a u zboží bez značky Rohlík výrobce neuvádí, skript je proto neoznačí.

## Vývoj

Zdroj je jen jeden, `babis-v-rohliku.user.js`. Rozšíření se z něj sestaví příkazem `node tools/build-extension.mjs`:

- `dist/babis-v-rohliku-chrome-*.zip` pro Chrome, Edge a Brave
- `dist/babis-v-rohliku-firefox-*.zip` pro Firefox
- `dist/safari` pro projekt v Xcode ve složce `safari/` (Mac, iPhone a iPad)

Texty pro obchody jsou ve `store/popisy.md`.

Testy: `node test/owner.test.js && node test/extension.test.js`

## Parodie a licence

Koláž je parodie. Projekt nesouvisí s Andrejem Babišem, holdingem Agrofert ani s Rohlíkem a nikdo z nich ho nepodporuje.

Kód je pod licencí MIT. Koláž v obrázcích (`screenshots/banner.png`, `screenshots/icon.png`, `extension/icons`, ikony ve složce `safari`, `docs/img/kolaz.webp`, `docs/img/icon.png`, `docs/img/og.jpg`) vychází z fotky [Andrej Babiš v roce 2020](https://commons.wikimedia.org/wiki/File:Andrej_Babi%C5%A1_v_roce_2020_(cropped).jpg) od Lucie Bartoš z Wikimedia Commons. Fotka je upravená (vyříznutá a vložená do rohlíku) a koláž je stejně jako originál pod licencí [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.cs).

## Inspirace

[Nakupuj bez Andreje](https://github.com/ReadyPlayerNaN/nakupuj-bez-andreje) (Pavel Žák) a [Babiš v Rohlíku](https://github.com/JanPetr/babis-v-rohliku) (Jan Petr), od kterého si tenhle projekt půjčil i název.

`babisovo.user.js` je kopie pro instalace z doby, kdy se projekt jmenoval Babišovo. Po jedné aktualizaci přejdou na nový soubor.
