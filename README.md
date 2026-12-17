![Babišovo označí na Rohlíku značky Agrofertu](https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/banner.png?v=3)

# Babišovo

Userscript, který na [Rohlíku](https://www.rohlik.cz) označí výrobky firem z holdingu Agrofert. Štítek s názvem firmy je ve výpisech, v detailu i v košíku a nic nezakrývá. Nad výpisem jde označené výrobky skrýt.

**Web s návodem krok za krokem: [kasparek-net.github.io/babisovo](https://kasparek-net.github.io/babisovo/)**

## Jak to vypadá

**Ve výpisu** má každý označený výrobek štítek s firmou:

![Výpis se štítky](https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/vypis.png)

**Po kliknutí na Skrýt** zůstane jen zbytek. Volba se pamatuje:

![Výpis se skrytými výrobky](https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/skryto.png)

**V detailu** je firma vidět i tam, kde ji název výrobku neprozradí:

![Detail výrobku](https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/detail.png)

**V košíku** je poslední šance si to rozmyslet:

![Košík](https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/kosik.png)

**Na mobilu:**

<img src="https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/mobil.png" width="320" alt="Výpis na mobilu">

## Instalace

1. Nainstaluj správce userscriptů: [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) pro Safari, nebo [Tampermonkey](https://www.tampermonkey.net/) pro Chrome a Firefox.
2. Otevři [babisovo.user.js](https://raw.githubusercontent.com/kasparek-net/babisovo/main/babisovo.user.js) a potvrď instalaci.

## Jak to pozná

Podle značky, kterou u produktu uvádí Rohlík. Seznam značek je v `BRANDS` v `babisovo.user.js`, firmy jsou ověřené proti konsolidované výroční zprávě Agrofertu za rok 2025.

**Výrobek bez štítku nemusí být mimo Agrofert.** U privátních značek (Dacello, Yutto, Rohlík Delikatesy…) a u zboží bez značky Rohlík výrobce neuvádí, skript je proto neoznačí.

## Vývoj

`node --test test/owner.test.js`

## Parodie

Logo je parodie. Projekt nesouvisí s holdingem Agrofert ani s Rohlíkem a nikdo z nich ho nepodporuje.

## Inspirace

[Nakupuj bez Andreje](https://github.com/ReadyPlayerNaN/nakupuj-bez-andreje) (Pavel Žák) a [Babiš v Rohlíku](https://github.com/JanPetr/babis-v-rohliku) (Jan Petr).
