/* Installer for the Deliveries page. One board at a time; nothing changes until Install is tapped.
   It adds a page, menu entry 15 and the card file, and refuses a board whose menu is not the expected shape.
   Adapted from ../lotto/casaray-lotto-setup.js. Config, per board (real values are never committed):
     boards: { casa-v4: { language_entity: ..., front_door_path: ..., recipients: [...] } } */
const BOARDS = { 'casa-v4': 'CasaRay PC', 'casaray-ipad': 'CasaRay iPad' };
const PAGE = 'deliveries', NAME = 'Deliveries', CARD = 'custom:casaray-deliveries-card', FILE = 'casaray-deliveries-card.js', LIMIT = 4194304;
export const ROUTES = ['home', 'weather', 'rubbish-collection', 'bills', 'family', 'rooms', 'climate', 'security', 'entertainment', 'energy', 'house-health', 'automations', 'alerts'];
const copy = o => JSON.parse(JSON.stringify(o)), txt = o => JSON.stringify(o);
const ours = v => v.path === PAGE && txt(v).includes(CARD);

/* The slide-out menu is one block of code, held in button templates and on some pages. These two pieces are all that is added to each copy. */
const ID = ',"deliveries":"15"', END = "\n+'</nav>";
const ITEM = b => `+item('deliveries','package-variant-closed','/${b}/deliveries',(zh?"<ruby>包裹<rt>baau1 gwo2</rt></ruby>":"Deliveries"))`;
const once = (s, x) => s.split(x).length === 2;
const eachMenu = (o, f) => { let n = 0; for (const k in o) { if (typeof o[k] === 'string') { if (o[k].includes('const menuIds={')) { o[k] = f(o[k]); n++; } } else if (o[k] && typeof o[k] === 'object') n += eachMenu(o[k], f); } return n; };
const addTo = (s, b) => {
  const ids = s.match(/const menuIds=\{[^{}]*\}/g);
  if (ids?.length !== 1 || !once(s, END) || !s.includes("const item=(k,i,p,l)=>") || !ROUTES.every(r => s.includes(`'/${b}/${r}'`))) throw Error('a menu is not in the expected form');
  if (/"15"/.test(ids[0]) || s.includes(`/${b}/${PAGE}'`)) throw Error('menu number 15 or a Deliveries entry is already in use');
  return s.replace(ids[0], () => ids[0].slice(0, -1) + ID + '}').replace(END, () => ITEM(b) + END);
};
/* Every page is header, then a row of side menu and content. */
const shell = v => { const r = v?.cards?.[0]?.card?.cards?.[0], row = r?.cards?.[1]; return r?.cards?.length === 2 && row?.type === 'horizontal-stack' && row.cards?.length === 2 ? row : null; };

export const plan = (config, b, card) => {
  const cfg = copy(config); if (!Array.isArray(cfg.views)) throw Error('this board has no page list');
  if (cfg.views.some(ours)) return { done: true, cfg };
  if (cfg.views.some(v => v.path === PAGE)) throw Error('a different page called deliveries already exists');
  if (!/^input_boolean\.\w+$/.test(card?.language_entity || '')) throw Error("this board's language helper is not set");
  if (card.front_door_path && !cfg.views.some(v => `/${b}/${v.path}` === card.front_door_path)) throw Error('the front door camera page was not found on this board');
  const menus = eachMenu(cfg, s => addTo(s, b)); if (!menus) throw Error('the numbered menu was not found');
  const view = copy(cfg.views.find(v => v.path === 'alerts') || {}), row = shell(view); if (!row) throw Error('the Alerts page, whose layout is copied, is not in the expected form');
  row.cards[1] = { type: 'vertical-stack', cards: [{ type: CARD, ...copy(card) }] };
  for (const c of row.cards[0].cards || []) if (c.variables?.active) c.variables.active = false;
  Object.assign(view, { title: `包裹 · ${NAME}`, path: PAGE, icon: 'mdi:package-variant-closed' }); delete view.visible; cfg.views.push(view);
  const bytes = new TextEncoder().encode(txt(cfg)).length; if (bytes > LIMIT * .98) throw Error('the board would be too large for Home Assistant to save');
  return { cfg, menus, bytes };
};
export const unplan = (config, b) => {
  const cfg = copy(config); if (!cfg.views.some(ours)) return { cfg, removed: 0 };
  cfg.views = cfg.views.filter(v => !ours(v)); let removed = 0;
  eachMenu(cfg, s => { if (s.includes(ITEM(b))) removed++; return s.replace(ID, '').replace(ITEM(b), ''); });
  return { cfg, removed };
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
      if (k === 'check') { const c = await get(this.h, b), p = plan(c, b, this.c[b]); this.seen[b] = p.done ? null : txt(c); this.say(p.done ? `${BOARDS[b]}: Deliveries is already there.` : `${BOARDS[b]}: ready. Adds 1 page and menu 15, in ${p.menus} ${p.menus === 1 ? 'copy' : 'copies'} of the menu. Nothing changed yet.`); }
      if (k === 'install') { const s = this.seen[b]; this.seen[b] = null; await install(this.h, b, this.c[b], s, (x, c) => this.backup(x, c)); this.say(`${BOARDS[b]}: installed and read back correctly. A backup went to this device's downloads. Refresh the board, then open menu 15.`); }
      if (k === 'undo') { const u = await undo(this.h, b); this.say(u.had ? `${BOARDS[b]}: Deliveries removed.` : `${BOARDS[b]}: nothing to undo.`); }
    } catch (e) { if (k !== 'undo') this.seen[b] = null; this.say(`Stopped: ${e.message || e.code || e}.`); }
    all.forEach(x => { x.disabled = x.dataset.k === 'install' && !this.seen[x.dataset.b]; });
  }
}
if (globalThis.customElements && !customElements.get('casaray-deliveries-setup')) customElements.define('casaray-deliveries-setup', Setup);
