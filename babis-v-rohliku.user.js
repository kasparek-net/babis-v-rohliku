// ==UserScript==
// @name         Babiš v Rohlíku
// @name:en      Agrofert labels for Rohlik.cz
// @namespace    https://github.com/kasparek-net
// @description  Labels products made by Agrofert companies on Rohlik.cz.
// @description:cs Označí na Rohlíku výrobky firem z holdingu Agrofert a ve výpisech je umí skrýt. Přepínač je v menu účtu, bez přihlášení pod vlaječkou.
// @version      2.0.1
// @license      MIT
// @icon         https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/screenshots/icon.png?v=5
// @homepageURL  https://github.com/kasparek-net/babis-v-rohliku
// @updateURL    https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/babis-v-rohliku.user.js
// @downloadURL  https://raw.githubusercontent.com/kasparek-net/babis-v-rohliku/main/babis-v-rohliku.user.js
// @match        https://www.rohlik.cz/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  // The extension and the userscript don't share window, but they do share the DOM.
  if (document.documentElement.dataset.babisovoMode) return;

  // Brand => company, checked against the Agrofert consolidated annual report 2025.
  const BRANDS = {
    'penam': 'Penam',
    'odkolek': 'Odkolek',
    'united bakeries': 'United Bakeries',
    'zelena louka': 'Pekárna Zelená louka',
    'lieken': 'Lieken',
    'golden toast': 'Lieken',
    'vodnanske kure': 'Vodňanská drůbež',
    'vodnanska kachna': 'Vodňanská drůbež',
    'vodnanska drubez': 'Vodňanská drůbež',
    'kostelecke uzeniny': 'Kostelecké uzeniny',
    'krahulik': 'Krahulík',
    'kmotr': 'Kmotr – Masna Kroměříž',
    'hyza': 'Hyza',
    'olma': 'Olma',
    'florian': 'Olma',
    'pierot': 'Olma',
    'tatra': 'Mlékárna Hlinsko',
    'mlekarna hlinsko': 'Mlékárna Hlinsko',
  };

  const norm = s => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  function owner(brand, name) {
    const b = norm(brand);
    if (b && b !== '-') return Object.hasOwn(BRANDS, b) ? BRANDS[b] : null;
    const n = `${norm(name)} `;
    const key = Object.keys(BRANDS).find(k => n.startsWith(`${k} `));
    return key ? BRANDS[key] : null;
  }

  const MODE_KEY = 'babisovo-mode';
  const MODES = [['label', 'Označit'], ['hide', 'Skrýt'], ['off', 'Vypnout']];
  const owners = new Map();
  const root = document.documentElement;

  const style = document.createElement('style');
  style.textContent = `
    [data-babisovo]::before{content:"Agrofert · " attr(data-babisovo);display:block;width:fit-content;max-width:100%;box-sizing:border-box;margin:0 0 4px;padding:2px 7px;border-radius:5px;background:#c62828;color:#fff;font:600 12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:0}
    h1[data-babisovo]::before{font-size:14px;margin-bottom:8px;padding:3px 9px}
    html[data-babisovo-mode="off"] [data-babisovo]::before{content:none}
    html[data-babisovo-mode="hide"] [data-test="products-grid"] div:has(> [data-babisovo-card]){display:none}
    #babisovo-bar{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:inherit}
    #babisovo-bar button{all:unset;cursor:pointer;font-weight:600;text-decoration:underline}
    #babisovo-guest{padding:10px 12px 12px;border-top:1px solid var(--grey-30,#ddd);background:var(--background-color-primary,#fff);color:var(--color-text-primary,#222);font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
    #babisovo-guest div{display:flex;gap:4px;margin-top:8px}
    #babisovo-guest button{all:unset;box-sizing:border-box;cursor:pointer;padding:7px 10px;border:1px solid var(--grey-30,#ddd);border-radius:6px;font-weight:600}
    #babisovo-guest button[aria-pressed="true"]{background:#c62828;border-color:#c62828;color:#fff}
    #babisovo-guest button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
    #babisovo-bar button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
  `;
  document.head.appendChild(style);

  let mode = localStorage.getItem(MODE_KEY) || (localStorage.getItem('babisovo-hide') ? 'hide' : 'label');
  if (!MODES.some(([m]) => m === mode)) mode = 'label';
  root.dataset.babisovoMode = mode;

  function setMode(m) {
    mode = m;
    root.dataset.babisovoMode = m;
    localStorage.setItem(MODE_KEY, m);
    localStorage.removeItem('babisovo-hide');
    renderMenu();
    renderGuestMenu();
    run();
  }

  // Signed-out visitors have no account menu, so they get the switch under the language flag.
  function renderGuestMenu() {
    const menu = document.querySelector('[data-test="language-switcher"] [data-test="dropdown-options"]');
    if (!menu) return;
    let box = document.getElementById('babisovo-guest');
    if (!box) {
      box = document.createElement('div');
      box.id = 'babisovo-guest';
      box.innerHTML = '<span>Babiš v Rohlíku</span><div role="group" aria-label="Babiš v Rohlíku: výrobky Agrofertu"></div>';
      for (const [m, name] of MODES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.mode = m;
        b.textContent = name;
        b.addEventListener('click', () => setMode(m));
        box.lastElementChild.append(b);
      }
    }
    if (box.parentElement !== menu) menu.append(box);
    for (const b of box.querySelectorAll('button')) {
      const on = String(b.dataset.mode === mode);
      if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
    }
  }

  // A row in Rohlik's account menu, styled like the "Vzhled" (theme) row above it.
  function renderMenu() {
    const themeRow = document.querySelector('[data-test="user-box-theme-light"]')?.parentElement?.parentElement;
    if (!themeRow) return;
    let row = document.getElementById('babisovo-menu');
    if (!row) {
      const [icon, label, group] = themeRow.children;
      const text = document.querySelector('[data-test="user-box-language-cz"] span')?.className || '';
      row = document.createElement('div');
      row.id = 'babisovo-menu';
      row.className = themeRow.className;
      row.style.cssText = 'flex-wrap:wrap;row-gap:8px';
      // Phosphor Icons "tag-fill", MIT license
      row.innerHTML = '<span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 256 256"><path fill="var(--color-icon-primary, currentColor)" d="M243.31 136L144 36.69A15.86 15.86 0 0 0 132.69 32H40a8 8 0 0 0-8 8v92.69A15.86 15.86 0 0 0 36.69 144L136 243.31a16 16 0 0 0 22.63 0l84.68-84.68a16 16 0 0 0 0-22.63M84 96a12 12 0 1 1 12-12a12 12 0 0 1-12 12"/></svg></span><span style="white-space:nowrap">Babiš v Rohlíku</span><div style="flex-basis:100%;padding-left:24px" role="group" aria-label="Babiš v Rohlíku: výrobky Agrofertu"></div>';
      [icon, label, group].forEach((el, i) => { row.children[i].className = el?.className || ''; });
      for (const [m, name] of MODES) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.mode = m;
        b.style.flex = '1';
        const span = document.createElement('span');
        span.className = text;
        span.textContent = name;
        b.append(span);
        b.addEventListener('click', () => setMode(m));
        row.lastElementChild.append(b);
      }
    }
    if (themeRow.nextElementSibling !== row) themeRow.after(row);
    const active = themeRow.querySelector('button[aria-pressed="true"]')?.className || '';
    const idle = themeRow.querySelector('button[aria-pressed="false"]')?.className || '';
    for (const b of row.querySelectorAll('button')) {
      const on = b.dataset.mode === mode;
      b.setAttribute('aria-pressed', on);
      const cls = on ? active : idle;
      if (b.className !== cls) b.className = cls;
    }
  }

  // Product URLs are /123-name, dialogs opened from the cart use ?productPopup=123-name.
  const idFrom = s => s?.match(/(?:^\/|[?&]productPopup=)(\d+)-/)?.[1];

  // Every product on the page: [id, element that carries the label, card].
  function findProducts() {
    const out = [];
    for (const card of document.querySelectorAll('[data-test^="productCard-"]')) {
      const id = card.dataset.test.match(/-(\d+)$/)?.[1];
      const name = id && card.querySelector('[data-test="productCard-body-name"]');
      if (name) out.push([id, name.parentElement, card]);
    }
    for (const a of document.querySelectorAll('a[data-test="cart-review-item-link"]')) {
      out.push([idFrom(a.getAttribute('href')), a]);
    }
    const h1 = document.querySelector('[data-test="product-detail"] h1');
    if (h1) out.push([idFrom(location.pathname + location.search), h1]);
    return out.filter(p => p[0]);
  }

  async function load(ids) {
    for (let i = 0; i < ids.length; i += 20) {
      const part = ids.slice(i, i + 20);
      const r = await fetch(`${location.origin}/api/v1/products?${part.map(id => `products=${id}`).join('&')}`);
      if (!r.ok) throw new Error(`products API ${r.status}`);
      for (const p of await r.json()) owners.set(String(p.id), owner(p.brand, p.name));
      for (const id of part) if (!owners.has(id)) owners.set(id, null);
    }
  }

  const setAttr = (el, name, value) => {
    if (!value) el.removeAttribute(name);
    else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  };

  function renderBar() {
    const grid = document.querySelector('[data-test="products-grid"]');
    const n = grid ? grid.querySelectorAll('[data-babisovo-card]').length : 0;
    let bar = document.getElementById('babisovo-bar');
    if (!n || mode === 'off') return bar?.remove();
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'babisovo-bar';
      bar.innerHTML = '<span></span><button type="button"></button>';
      bar.querySelector('button').addEventListener('click', () => {
        setMode(mode === 'hide' ? 'label' : 'hide');
      });
    }
    if (bar.nextElementSibling !== grid) grid.before(bar);
    const hidden = mode === 'hide';
    const text = `${hidden ? 'Skryté výrobky' : 'Výrobky'} Agrofertu: ${n}`;
    const [span, btn] = bar.children;
    if (span.textContent !== text) span.textContent = text;
    const action = hidden ? 'Zobrazit' : 'Skrýt';
    if (btn.textContent !== action) btn.textContent = action;
  }

  let busy = false;
  let retryAt = 0;

  async function run() {
    if (busy || document.hidden) return;
    busy = true;
    try {
      renderMenu();
      renderGuestMenu();
      if (mode === 'off') return renderBar();
      const missing = [...new Set(findProducts().map(p => p[0]))].filter(id => !owners.has(id));
      if (missing.length && Date.now() >= retryAt) {
        await load(missing).catch(() => { retryAt = Date.now() + 30000; });
      }
      for (const [id, el, card] of findProducts()) {
        const company = owners.get(id);
        setAttr(el, 'data-babisovo', company);
        if (card) setAttr(card, 'data-babisovo-card', company && '1');
      }
      renderBar();
    } finally {
      busy = false;
    }
  }

  new MutationObserver(() => {
    if (!document.getElementById('babisovo-menu')) renderMenu();
    if (!document.getElementById('babisovo-guest')) renderGuestMenu();
  }).observe(document.body, { childList: true, subtree: true });

  run();
  setInterval(run, 1000);
})();
