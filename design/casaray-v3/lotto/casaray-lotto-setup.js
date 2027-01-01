/* One-off installer for The Lotto page on casa-v4 and casaray-ipad. Owner approved 01/01/2027.
   It adds a page and menu entry 14, and touches nothing else. It changes nothing until Install is tapped,
   and refuses a board whose menu is not the shape it expects. Undo removes only what it added. */
const BOARDS = { 'casa-v4': 'CasaRay PC', 'casaray-ipad': 'CasaRay iPad' };
const PAGE = 'lotto', NAME = 'The Lotto', ZH = '乐透', ICON = 'mdi:ticket-confirmation-outline';
const BASE = new URL('.', import.meta.url).href, CARD_URL = BASE + 'casaray-lotto-card.js';
const FEED = 'https://raw.githubusercontent.com/deezr168-blip/Deez-Smart-Home/casaray-v3/agent-lotto-20270101/design/casaray-v3/lotto/results.json';
const ROUTES = ['home', 'weather', 'rubbish-collection', 'bills', 'family', 'rooms', 'climate', 'security', 'entertainment', 'energy', 'house-health', 'automations', 'alerts'];
/* Entries the new one may be copied from: route, menu number, English label. */
const MODELS = [['automations', '12', 'Automations'], ['weather', '02', 'Weather'], ['family', '05', 'Family'], ['alerts', '13', 'Alerts']];
const copy = o => JSON.parse(JSON.stringify(o)), txt = o => JSON.stringify(o);
const goes = (c, b, r) => new RegExp(`/${b}/${r}(?![\\w-])`).test(txt(c));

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

/* Turn a copied entry into entry 14, or null when it is not a plain label. */
const relabel = (json, b, [route, num, label]) => {
  const c = JSON.parse(json); if (c.entity || /states\[|entity\.state|hass\./.test(json)) return null;
  let n = 0, l = 0;
  const fix = o => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') fix(v); else if (typeof v === 'string') o[k] = v
    .replace(new RegExp(`/${b}/${route}(?![\\w-])`, 'g'), `/${b}/${PAGE}`)
    .replace(new RegExp(`(?<![\\d.#])${num}(?![\\d.%a-zA-Z])`, 'g'), () => (n++, '14'))
    .replace(new RegExp(`\\b${label}\\b`, 'g'), () => (l++, NAME))
    .replace(/[\u3400-\u9fff]+/g, ZH).replace(/mdi:[a-z0-9-]+/g, ICON); } };
  fix(c); return n === 1 && l >= 1 && goes(c, b, PAGE) ? c : null;
};

export const plan = (config, b) => {
  const cfg = copy(config); if (!Array.isArray(cfg.views)) throw Error('this board has no page list');
  if (cfg.views.some(v => v.path === PAGE)) return { done: true, cfg };
  const found = cfg.views.map(v => ({ v, m: menus(v, b) }));
  if (found.some(f => f.m.length > 1)) throw Error('a page has more than one menu');
  const pages = found.filter(f => f.m.length).map(f => ({ v: f.v, ...f.m[0] }));
  if (pages.length < 30) throw Error(`expected about 41 pages with the menu, found ${pages.length}`);
  if (pages.some(p => goes(p.stack, b, PAGE))) throw Error('a Lotto menu entry already exists without its page');
  const normal = ROUTES.map((r, i) => common(pages.map(p => txt(p.stack.cards[p.hit[i]]))));
  let entry, model; for (const m of MODELS) if ((entry = relabel(normal[ROUTES.indexOf(m[0])], b, m))) { model = m; break; }
  if (!entry) throw Error('menu entries are not plain labels, so entry 14 cannot be copied safely');
  /* New page: an existing page's shell, its menu unselected, its content swapped for the card. */
  const src = pages.find(p => p.v.path === 'alerts') || pages.find(p => p.v.path === 'weather'); if (!src) throw Error('no page to copy the layout from');
  const view = copy(src.v), shell = menus(view, b)[0]; shell.hit.forEach((at, i) => { shell.stack.cards[at] = JSON.parse(normal[i]); });
  const own = pages.find(p => p.v.path === model[0]), sel = own && relabel(txt(own.stack.cards[own.hit[ROUTES.indexOf(model[0])]]), b, model);
  const row = shell.parent?.cards, at = row?.indexOf(shell.stack); if (!row || row.length !== 2) throw Error('the page layout around the menu is not menu plus content');
  row[1 - at] = { type: 'vertical-stack', cards: [{ type: 'custom:casaray-lotto-card', source: FEED, language_entity: 'input_boolean.chinese_dashboard' }] };
  const put = (p, e) => p.stack.cards.splice(Math.max(...p.hit) + 1, 0, copy(e));
  pages.forEach(p => put(p, entry)); put(shell, sel || entry);
  Object.assign(view, { title: NAME, path: PAGE, icon: ICON }); delete view.subview; delete view.visible; cfg.views.push(view);
  return { cfg, pages: pages.length, entry, copied: model[2] };
};
export const unplan = (config, b) => {
  const cfg = copy(config); let n = 0; cfg.views = cfg.views.filter(v => v.path !== PAGE);
  for (const v of cfg.views) for (const m of menus(v, b)) { const k = m.stack.cards.length; m.stack.cards = m.stack.cards.filter(c => !goes(c, b, PAGE)); n += k - m.stack.cards.length; }
  return { cfg, removed: n };
};

class Setup extends (globalThis.HTMLElement || Object) {
  setConfig() {} getCardSize() { return 6; }
  set hass(h) { this.h = h; if (!this.ready) { this.ready = 1; this.paint(); } }
  say(t) { const p = document.createElement('p'); p.textContent = t; p.style.margin = '6px 0'; this.querySelector('#log').append(p); }
  paint() {
    this.innerHTML = `<ha-card style="padding:20px;display:block"><h2 style="margin:0 0 8px">Install The Lotto</h2><p style="margin:0 0 14px">Adds The Lotto as menu 14 on CasaRay PC and CasaRay iPad. Tap Check first; it changes nothing.</p><div style="display:flex;gap:10px;flex-wrap:wrap"></div><div id="log" role="status" style="margin-top:14px"></div></ha-card>`;
    const row = this.querySelector('div'); this.b = {};
    for (const [k, t] of [['check', '1. Check'], ['install', '2. Install'], ['undo', 'Undo']]) {
      const x = document.createElement('button'); x.textContent = t; x.id = k; x.style.cssText = 'font:inherit;min-height:48px;padding:0 20px;border-radius:12px;border:1px solid #8886;cursor:pointer'; x.onclick = () => this.run(k); row.append(x); this.b[k] = x;
    }
    this.b.install.disabled = true;
  }
  get(b) { return this.h.callWS({ type: 'lovelace/config', url_path: b, force: true }); }
  save(b, config) { return this.h.callWS({ type: 'lovelace/config/save', url_path: b, config }); }
  async run(k) {
    this.querySelector('#log').textContent = ''; Object.values(this.b).forEach(x => { x.disabled = true; }); let ok = false;
    try { if (!this.h.user?.is_admin) throw Error('sign in with an administrator account'); ok = await this[k + 'Run'](); }
    catch (e) { this.say(`Stopped: ${e.message || e.code || e}.`); }
    this.b.check.disabled = this.b.undo.disabled = false; this.b.install.disabled = !(k === 'check' && ok);
  }
  async checkRun() {
    this.seen = {}; let todo = 0, bad = 0;
    for (const b in BOARDS) try {
      const c = await this.get(b), p = plan(c, b); this.seen[b] = txt(c);
      if (p.done) this.say(`${BOARDS[b]}: The Lotto is already there.`); else { todo++; this.say(`${BOARDS[b]}: ready. Adds 1 page and menu 14 on ${p.pages} pages.`); }
    } catch (e) { bad++; this.say(`${BOARDS[b]}: not safe to change, ${e.message || e.code}.`); }
    this.say(bad ? 'Nothing was changed. Send me this message.' : todo ? 'Nothing changed yet. Tap 2. Install to go ahead.' : 'Nothing to do.'); return !bad && todo > 0;
  }
  async installRun() {
    const jobs = [];
    for (const b in BOARDS) { const c = await this.get(b); if (txt(c) !== this.seen[b]) throw Error(`${BOARDS[b]} was edited since the check, so check again`); const p = plan(c, b); if (!p.done) jobs.push([b, c, p.cfg]); }
    const res = await this.h.callWS({ type: 'lovelace/resources' });
    if (!res.some(r => r.url.includes('casaray-lotto-card.js'))) await this.h.callWS({ type: 'lovelace/resources/create', res_type: 'module', url: CARD_URL });
    this.say('Card added.'); const kept = [];
    try {
      for (const [b, old, next] of jobs) {
        kept.push([b, old]); await this.save(b, next);
        if (txt(await this.get(b)) !== txt(next)) throw Error(`${BOARDS[b]} did not save correctly`);
        this.say(`${BOARDS[b]}: installed and read back correctly.`);
      }
    } catch (e) { for (const [b, old] of kept) { await this.save(b, old); this.say(`${BOARDS[b]}: put back as it was.`); } throw e; }
    this.say('Done. Refresh each device, then open menu 14, The Lotto.'); return true;
  }
  async undoRun() {
    for (const b in BOARDS) { const c = await this.get(b), u = unplan(c, b); if (txt(c) === txt(u.cfg)) this.say(`${BOARDS[b]}: nothing to undo.`); else { await this.save(b, u.cfg); this.say(`${BOARDS[b]}: The Lotto removed from ${u.removed} menus.`); } }
    for (const r of await this.h.callWS({ type: 'lovelace/resources' })) if (r.url.includes('casaray-lotto-card.js')) await this.h.callWS({ type: 'lovelace/resources/delete', resource_id: r.id });
    return true;
  }
}
if (globalThis.customElements && !customElements.get('casaray-lotto-setup')) customElements.define('casaray-lotto-setup', Setup);
