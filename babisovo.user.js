// ==UserScript==
// @name         Babiš v Rohlíku
// @name:en      Agrofert labels for Rohlik.cz
// @namespace    https://github.com/kasparek-net
// @description  Labels products made by Agrofert companies on Rohlik.cz.
// @description:cs Označí na Rohlíku výrobky firem z holdingu Agrofert a ve výpisech je umí skrýt.
// @version      1.0.4
// @license      MIT
// @icon         https://raw.githubusercontent.com/kasparek-net/babisovo/main/screenshots/icon.png?v=4
// @homepageURL  https://github.com/kasparek-net/babisovo
// @updateURL    https://raw.githubusercontent.com/kasparek-net/babisovo/main/babisovo.user.js
// @downloadURL  https://raw.githubusercontent.com/kasparek-net/babisovo/main/babisovo.user.js
// @match        https://www.rohlik.cz/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  if (window.__babisovo) return;
  window.__babisovo = true;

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

  const HIDE_KEY = 'babisovo-hide';
  const owners = new Map();
  const root = document.documentElement;

  const style = document.createElement('style');
  style.textContent = `
    [data-babisovo]::before{content:"Agrofert · " attr(data-babisovo);display:block;width:fit-content;max-width:100%;box-sizing:border-box;margin:0 0 4px;padding:2px 7px;border-radius:5px;background:#c62828;color:#fff;font:600 12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:0}
    h1[data-babisovo]::before{font-size:14px;margin-bottom:8px;padding:3px 9px}
    html[data-babisovo-hide] [data-test="products-grid"] div:has(> [data-babisovo-card]){display:none}
    #babisovo-bar{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:inherit}
    #babisovo-bar button{all:unset;cursor:pointer;font-weight:600;text-decoration:underline}
    #babisovo-bar button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
  `;
  document.head.appendChild(style);

  const setHide = on => {
    root.toggleAttribute('data-babisovo-hide', on);
    localStorage.setItem(HIDE_KEY, on ? '1' : '');
  };
  setHide(!!localStorage.getItem(HIDE_KEY));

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
    if (!n) return bar?.remove();
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'babisovo-bar';
      bar.innerHTML = '<span></span><button type="button"></button>';
      bar.querySelector('button').addEventListener('click', () => {
        setHide(!root.hasAttribute('data-babisovo-hide'));
        renderBar();
      });
    }
    if (bar.nextElementSibling !== grid) grid.before(bar);
    const hidden = root.hasAttribute('data-babisovo-hide');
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

  run();
  setInterval(run, 1000);
})();
