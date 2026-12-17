# Babišovo

Userscript, který na [Rohlíku](https://www.rohlik.cz) označí výrobky firem z holdingu Agrofert. Štítek s názvem firmy je ve výpisech, v detailu i v košíku a nic nezakrývá. Nad výpisem jde označené výrobky skrýt.

## Jak to pozná

Podle značky, kterou u produktu uvádí Rohlík. Seznam značek je v `BRANDS` v `babisovo.user.js`, firmy jsou ověřené proti konsolidované výroční zprávě Agrofertu za rok 2025.

**Výrobek bez štítku nemusí být mimo Agrofert.** U privátních značek (Dacello, Yutto, Rohlík Delikatesy…) a u zboží bez značky Rohlík výrobce neuvádí, skript je proto neoznačí.

## Vývoj

`node --test test/owner.test.js`

## Inspirace

[Nakupuj bez Andreje](https://github.com/ReadyPlayerNaN/nakupuj-bez-andreje) (Pavel Žák) a [Babiš v Rohlíku](https://github.com/JanPetr/babis-v-rohliku) (Jan Petr).
