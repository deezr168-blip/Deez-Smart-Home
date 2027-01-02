/* Installer for the Deliveries page. One board at a time; nothing changes until Install is tapped.
   It adds a page, menu entry 15 and the card file, and refuses a board whose menu is not the expected shape.
   Adapted from ../lotto/casaray-lotto-setup.js. Config, per board (real values are never committed):
     boards: { casa-v4: { language_entity: ..., front_door_path: ..., recipients: [...] } } */
const BOARDS = { 'casa-v4': 'CasaRay PC', 'casaray-ipad': 'CasaRay iPad' };
const PAGE = 'deliveries', NAME = 'Deliveries', NUM = '15', HAN = [['包', 'baau1'], ['裹', 'gwo2']], ICON = 'mdi:package-variant-closed', CARD = 'custom:casaray-deliveries-card', FILE = 'casaray-deliveries-card.js';
export const ROUTES = ['home', 'weather', 'rubbish-collection', 'bills', 'family', 'rooms', 'climate', 'security', 'entertainment', 'energy', 'house-health', 'automations', 'alerts'];
/* Entries the new one may be copied from: route, menu number, English label. */
const MODELS = [['automations', '12', 'Automations'], ['weather', '02', 'Weather'], ['family', '05', 'Family'], ['alerts', '13', 'Alerts']];
const copy = o => JSON.parse(JSON.stringify(o)), txt = o => JSON.stringify(o);
const goes = (c, b, r) => new RegExp(`/${b}/${r}(?![\\w-])`).test(txt(c));
const ours = v => v.path === PAGE && txt(v).includes(CARD);

/* Every menu: a stack holding one entry per route, in any order. */
const menus = (view, b) => {
  const out = [], walk = (o, up) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.cards) && o.type === 'vertical-stack') {
      const hit = ROUTES.map(r => o.cards.findIndex(c => c?.type === 'custom:button-card' && goes(c, b, r)));
      if (hit.every(i => i >= 0) && new Set(hit).size === ROUTES.length) { out.push({ stack: o, parent: up, hit }); return; }
    }
    for (const v of Object.values(o)) walk(v, Array.isArray(o) ? up : o);
  };
  walk(view, null); return out;
};
const common = list => { const n = new Map(); for (const x of list) n.set(x, (n.get(x) || 0) + 1); return [...n].sort((a, b) => b[1] - a[1])[0][0]; };

/* Turn a copied entry into entry 15, or null when any part of it is not understood. */
const relabel = (json, b, [route, num, label]) => {
  const c = JSON.parse(json); let n = 0, l = 0, odd = false;
  const fix = o => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') fix(v); else if (typeof v === 'string') {
    let s = v.replace(new RegExp(`/${b}/${route}(?![\\w-])`, 'g'), `/${b}/${PAGE}`)
      .replace(new RegExp(`(?<![\\d.#])${num}(?![\\d.%a-zA-Z])`, 'g'), () => (n++, NUM))
      .replace(new RegExp(`\\b${label}\\b`, 'g'), () => (l++, NAME)).replace(/mdi:[a-z0-9-]+/g, ICON);
    /* Chinese: a whole run of ruby, or one run of plain characters. Loose romanisation beside it means refuse. */
    const run = /(?:<ruby[^>]*>(?:(?!<\/ruby>).)*<\/ruby>\s*)+/g, parts = [];
    s = s.replace(run, m => { const rt = m.match(/<rt[^>]*>/)?.[0] || '<rt>', rb = m.match(/<ruby[^>]*>/)[0]; parts.push(HAN.map(([h, j]) => `${rb}${h}${rt}${j}</rt></ruby>`).join('')); return `\u0000${parts.length - 1}\u0000`; });
    s = s.replace(/[\u3400-\u9fff]+/g, () => { if (/[a-z]+[1-6]\b/.test(s)) odd = true; return HAN.map(x => x[0]).join(''); });
    o[k] = s.replace(/\u0000(\d+)\u0000/g, (_, i) => parts[i]);
  } } };
  if (c.entity || /states\[['"](?!input_boolean\.)|entity\.state/.test(json)) return null;
  fix(c); return !odd && n === 1 && l >= 1 && goes(c, b, PAGE) ? c : null;
};

export const plan = (config, b, card) => {
  const cfg = copy(config); if (!Array.isArray(cfg.views)) throw Error('this board has no page list');
  if (cfg.views.some(ours)) return { done: true, cfg };
  if (cfg.views.some(v => v.path === PAGE)) throw Error('a different page called deliveries already exists');
  if (!/^input_boolean\.\w+$/.test(card?.language_entity || '')) throw Error("this board's language helper is not set");
  if (card.front_door_path && !cfg.views.some(v => `/${b}/${v.path}` === card.front_door_path)) throw Error('the front door camera page was not found on this board');
  const found = cfg.views.map(v => ({ v, m: menus(v, b) }));
  if (found.some(f => f.m.length > 1)) throw Error('a page has more than one menu');
  const pages = found.filter(f => f.m.length).map(f => ({ v: f.v, ...f.m[0] }));
  if (pages.length < 30) throw Error(`expected over 30 pages with the menu, found ${pages.length}`);
  if (pages.some(p => goes(p.stack, b, PAGE))) throw Error('a Deliveries menu entry already exists without its page');
  const normal = ROUTES.map((r, i) => common(pages.map(p => txt(p.stack.cards[p.hit[i]]))));
  let entry, model; for (const m of MODELS) if ((entry = relabel(normal[ROUTES.indexOf(m[0])], b, m))) { model = m; break; }
  if (!entry) throw Error('the menu entries are not in a form that can be copied safely');
  /* New page: an existing page's shell, its menu unselected, its content swapped for the card. */
  const src = pages.find(p => p.v.path === 'alerts') || pages.find(p => p.v.path === 'weather'); if (!src) throw Error('no page to copy the layout from');
  const view = copy(src.v), shell = menus(view, b)[0]; shell.hit.forEach((at, i) => { shell.stack.cards[at] = JSON.parse(normal[i]); });
  const own = pages.find(p => p.v.path === model[0]), sel = own && relabel(txt(own.stack.cards[own.hit[ROUTES.indexOf(model[0])]]), b, model);
  const row = shell.parent?.cards, at = row?.indexOf(shell.stack); if (!row || row.length !== 2) throw Error('the page layout around the menu is not menu plus content');
  row[1 - at] = { type: 'vertical-stack', cards: [{ type: CARD, ...copy(card) }] };
  const put = (p, e) => { const lotto = p.stack.cards.findIndex(c => goes(c, b, 'lotto')); p.stack.cards.splice(Math.max(lotto, ...p.hit) + 1, 0, copy(e)); };
  pages.forEach(p => put(p, entry)); put(shell, sel || entry);
  Object.assign(view, { title: NAME, path: PAGE, icon: ICON }); delete view.subview; delete view.visible; cfg.views.push(view);
  return { cfg, pages: pages.length };
};
export const unplan = (config, b) => {
  const cfg = copy(config); let n = 0; if (!cfg.views.some(ours)) return { cfg, removed: 0 };
  cfg.views = cfg.views.filter(v => !ours(v));
  for (const v of cfg.views) for (const m of menus(v, b)) { const k = m.stack.cards.length; m.stack.cards = m.stack.cards.filter(c => !goes(c, b, PAGE)); n += k - m.stack.cards.length; }
  return { cfg, removed: n };
};

const get = (h, b) => h.callWS({ type: 'lovelace/config', url_path: b, force: true });
const save = async (h, b, config) => { await h.callWS({ type: 'lovelace/config/save', url_path: b, config }); if (txt(await get(h, b)) !== txt(config)) throw Error(`${BOARDS[b]} did not save correctly`); };
const files = async h => (await h.callWS({ type: 'lovelace/resources' })).filter(r => r.url.includes(FILE));
const dropFile = async h => { for (const r of await files(h)) await h.callWS({ type: 'lovelace/resources/delete', resource_id: r.id }); };

export const install = async (h, b, card, seen, backup) => {
  const old = await get(h, b); if (txt(old) !== seen) throw Error(`${BOARDS[b]} was edited since the check, so check again`);
  const p = plan(old, b, card); if (p.done) return p;
  backup(b, old); const fresh = !(await files(h)).length;
  if (fresh) await h.callWS({ type: 'lovelace/resources/create', res_type: 'module', url: new URL(FILE, import.meta.url).href });
  try { await save(h, b, p.cfg); } catch (e) { await save(h, b, old); if (fresh) await dropFile(h); throw Error(`${e.message}, so it was put back as it was`); }
  return p;
};
export const undo = async (h, b) => {
  const old = await get(h, b), u = unplan(old, b), had = txt(old) !== txt(u.cfg); if (had) await save(h, b, u.cfg);
  let used = false; for (const x in BOARDS) if ((await get(h, x)).views?.some(ours)) used = true;
  if (!used) await dropFile(h); return { had, removed: u.removed };
};

class Setup extends (globalThis.HTMLElement || Object) {
  setConfig(c) { this.c = c?.boards || {}; this.seen = {}; } getCardSize() { return 6; }
  set hass(h) { this.h = h; if (!this.ready) { this.ready = 1; this.paint(); } }
  say(t) { const p = document.createElement('p'); p.textContent = t; p.style.margin = '6px 0'; this.querySelector('#log').append(p); }
  paint() {
    this.innerHTML = '<ha-card style="padding:20px;display:block"><h2 style="margin:0 0 8px">Install Deliveries</h2><p style="margin:0 0 14px">Adds the Deliveries page and menu 15, one board at a time. Check changes nothing.</p><div id="rows" style="display:grid;gap:12px"></div><div id="log" role="status" style="margin-top:14px"></div></ha-card>';
    for (const b in BOARDS) {
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center'; row.append(Object.assign(document.createElement('b'), { textContent: BOARDS[b] }));
      for (const [k, t] of [['check', 'Check'], ['install', 'Install'], ['undo', 'Undo']]) { const x = document.createElement('button'); x.textContent = t; x.dataset.k = k; x.dataset.b = b; x.disabled = k === 'install'; x.style.cssText = 'font:inherit;min-height:48px;padding:0 20px;border-radius:12px;border:1px solid #8886;cursor:pointer'; x.onclick = () => this.run(k, b); row.append(x); }
      this.querySelector('#rows').append(row);
    }
  }
  backup(b, config) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt(config)], { type: 'application/json' })); a.download = `${b}-before-deliveries-${Date.now()}.json`; a.click(); }
  async run(k, b) {
    const all = [...this.querySelectorAll('button')]; this.querySelector('#log').textContent = ''; all.forEach(x => { x.disabled = true; });
    try {
      if (!this.h.user?.is_admin) throw Error('sign in with an administrator account');
      if (this.c[b]?.language_entity && !this.h.states[this.c[b].language_entity]) throw Error("this board's language helper does not exist");
      if (k === 'check') { const c = await get(this.h, b), p = plan(c, b, this.c[b]); this.seen[b] = p.done ? null : txt(c); this.say(p.done ? `${BOARDS[b]}: Deliveries is already there.` : `${BOARDS[b]}: ready. Adds 1 page and menu 15 on ${p.pages} pages. Nothing changed yet.`); }
      if (k === 'install') { const s = this.seen[b]; this.seen[b] = null; await install(this.h, b, this.c[b], s, (x, c) => this.backup(x, c)); this.say(`${BOARDS[b]}: installed and read back correctly. A backup went to this device's downloads. Refresh the board, then open menu 15.`); }
      if (k === 'undo') { const u = await undo(this.h, b); this.say(u.had ? `${BOARDS[b]}: Deliveries removed from ${u.removed} menus.` : `${BOARDS[b]}: nothing to undo.`); }
    } catch (e) { if (k !== 'undo') this.seen[b] = null; this.say(`Stopped: ${e.message || e.code || e}.`); }
    all.forEach(x => { x.disabled = x.dataset.k === 'install' && !this.seen[x.dataset.b]; });
  }
}
if (globalThis.customElements && !customElements.get('casaray-deliveries-setup')) customElements.define('casaray-deliveries-setup', Setup);
