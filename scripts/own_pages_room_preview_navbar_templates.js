// Own pages for Solstice Room Preview and the navbar-card template store (19/12/2026).
//
// Owner rule, 18/12/2026: "Each board should have its own same build for each page they
// shouldnt be pullung page from othrr build". Asked whether to fix the last two dashboards
// that still link to other boards, the owner answered "Yes, fix them" (19/12/2026).
//
// solstice-room-preview holds preview copies of pages from other boards (Solstice's Parents'
// room, each board's weather page and four weather rollbacks). Each copy kept its home board's
// menu, so most taps left the preview board. This:
//   - replaces each borrowed menu (Solstice's button list, Casa's side list, Atlas's navbar)
//     with a menu of the preview board's own pages, in the same button style and language switch;
//   - copies Solstice's "Parents' room · air-con" page (v2-parents-room) in as a sub-page, since
//     the Parents' room tiles open it;
//   - points weather cards at the board's own weather copies and "Home" at the board's first page;
//   - turns other links into the entity's own details, or drops a button that only opened
//     another board;
//   - copies the four Casa button templates weather-rollback-2 uses (it had none, so it did not
//     render).
// navbar-card-templates is navbar-card's shared template store ("Navbar template"). No navbar
// on any dashboard uses that template (Atlas and Halo use their own YAML templates). Its two
// routes into Solstice are removed; Automations, Settings and More stay.
//
// Run in the browser console of a signed-in Home Assistant tab (admin), after saving the
// rollback copies:
//   rollback-own-pages-solstice-room-preview-19-12, rollback-own-pages-navbar-card-templates-19-12
// Usage:
//   const r = await ownPagesPreview(conn, {save: false});  // dry run
//   const r = await ownPagesPreview(conn, {save: true});   // re-reads each, saves, reads back

const BOARD = '/solstice-room-preview';
const OTHER = ['casaray-v3', 'halo-preview-pc', 'halo-preview-ipad', 'casa-v4', 'casaray-living-house', 'atlas-ledger'];
const LINK = new RegExp('/(' + OTHER.join('|') + ')(?:/([a-z0-9-]*))?(?![a-z0-9-])', 'g');
const IS_LINK = new RegExp('/(' + OTHER.join('|') + ')(?![a-z0-9-])');
const ORIGIN_WEATHER = { 'casaray-v3': 'solstice-weather', 'halo-preview-pc': 'atlas-weather', 'halo-preview-ipad': 'halo-weather', 'casa-v4': 'casa-weather' };
const OWN = [
  { path: 'parents-room', en: 'Parents’ room', zh: '爸媽房 · Bàmā fáng', icon: 'mdi:bed-double-outline' },
  { path: 'atlas-weather', en: 'Atlas weather', zh: 'Atlas 天氣 · Tiānqì', icon: 'mdi:monitor' },
  { path: 'halo-weather', en: 'Halo weather', zh: 'Halo 天氣 · Tiānqì', icon: 'mdi:tablet' },
  { path: 'casa-weather', en: 'Casa weather', zh: 'Casa 天氣 · Tiānqì', icon: 'mdi:cellphone' },
  { path: 'solstice-weather', en: 'Solstice weather', zh: 'Solstice 天氣 · Tiānqì', icon: 'mdi:weather-partly-cloudy' },
];
const CASA_TEMPLATES = ['casa_menu', 'casa_plain', 'casa_tile', 'casa_side_item'];

const CLONE = (o) => JSON.parse(JSON.stringify(o));
function mapStrings(o, fn) {
  if (typeof o === 'string') return fn(o);
  if (Array.isArray(o)) return o.map((x) => mapStrings(x, fn));
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = mapStrings(o[k], fn); return r; }
  return o;
}
function walk(o, fn) {
  if (Array.isArray(o)) { o.forEach((x) => walk(x, fn)); return; }
  if (o && typeof o === 'object') { fn(o); for (const k in o) walk(o[k], fn); }
}
const label = (h, e) => `[[[ return (states['${h}'] && states['${h}'].state === 'on') ? '${e.zh}' : '${e.en}'; ]]]`;
const helperOf = (o) => ((JSON.stringify(o).match(/input_boolean\.[a-z0-9_]+_chinese/) || [])[0]) || 'input_boolean.halo_pc_chinese';

// Where a link to another board goes on this board, or null if this board has no such page.
function target(board, page) {
  page = page || '';
  if (page === 'weather' && ORIGIN_WEATHER[board]) return BOARD + '/' + ORIGIN_WEATHER[board];
  if (board === 'casaray-v3' && page === 'v2-parents-room') return BOARD + '/v2-parents-room';
  if (page === 'parents-room') return BOARD + '/parents-room';
  if (page === '' || page === 'home') return BOARD + '/parents-room';
  return null;
}
const WHOLE = new RegExp('^/(' + OTHER.join('|') + ')(?:/([a-z0-9-]*))?/?(?:[?#].*)?$');
const mapPath = (p) => { const m = p.match(WHOLE); return m ? target(m[1], m[2]) : null; };
const navOf = (c) => c && c.tap_action && c.tap_action.action === 'navigate' && typeof c.tap_action.navigation_path === 'string' ? c.tap_action.navigation_path : null;
const isOtherNav = (c) => { const p = navOf(c); return !!(p && IS_LINK.test(p)); };

// A borrowed menu: three or more button-cards in one list that open another board.
function replaceMenus(o) {
  walk(o, (x) => {
    for (const k in x) {
      const arr = x[k];
      if (!Array.isArray(arr)) continue;
      const idx = arr.map((c, i) => (c && c.type === 'custom:button-card' && isOtherNav(c)) ? i : -1).filter((i) => i >= 0);
      if (idx.length < 3) continue;
      const tpl = arr[idx[0]]; const old = navOf(tpl); const h = helperOf(tpl);
      const items = OWN.map((e) => {
        let c = mapStrings(CLONE(tpl), (s) => s.split(old).join(BOARD + '/' + e.path));
        c.name = label(h, e);
        if ('icon' in c) c.icon = e.icon;
        c.tap_action = Object.assign({}, c.tap_action, { action: 'navigate', navigation_path: BOARD + '/' + e.path });
        return c;
      });
      const kept = arr.filter((c, i) => !idx.includes(i));
      kept.splice(idx[0], 0, ...items);
      x[k] = kept;
    }
  });
}

// Atlas's navbar: keep its back arrow and language button, replace its pages with ours.
function replaceNavbars(o) {
  walk(o, (x) => {
    if (x.type !== 'custom:navbar-card' || !Array.isArray(x.routes)) return;
    if (!x.routes.some((r) => IS_LINK.test(JSON.stringify(r)))) return;
    const h = helperOf(x);
    const keep = x.routes.filter((r) => !r.url && !r.popup && r.tap_action && r.tap_action.action === 'custom-js-action');
    const templates = []; const seen = new Set();
    for (const r of x.routes) if (r.url && !seen.has(JSON.stringify(r.hidden))) { seen.add(JSON.stringify(r.hidden)); templates.push(r); }
    const own = [];
    for (const t of templates) for (const e of OWN) {
      const c = mapStrings(CLONE(t), (s) => s.split(t.url).join(BOARD + '/' + e.path));
      c.url = BOARD + '/' + e.path; c.icon = e.icon; c.label = label(h, e); delete c.popup;
      own.push(c);
    }
    x.routes = [...keep, ...own];
  });
}

// Every other tap that leaves the board.
function fixTaps(o) {
  const drop = new Set();
  walk(o, (x) => {
    for (const k of ['tap_action', 'hold_action', 'double_tap_action']) {
      const a = x[k];
      if (!a || a.action !== 'navigate' || typeof a.navigation_path !== 'string' || !IS_LINK.test(a.navigation_path)) continue;
      const t = mapPath(a.navigation_path);
      if (t) a.navigation_path = t;
      else if (x.entity) x[k] = { action: 'more-info' };
      else if (k === 'tap_action') drop.add(x);
      else x[k] = { action: 'none' };
    }
  });
  const prune = (y) => {
    if (Array.isArray(y)) return y.filter((c) => !drop.has(c)).map(prune);
    if (y && typeof y === 'object') { const r = {}; for (const k in y) r[k] = prune(y[k]); return r; }
    return y;
  };
  let out = prune(o);
  if (Array.isArray(out.sections)) out.sections = out.sections.filter((s) => !(Array.isArray(s.cards) && s.cards.length === 0));
  if (Array.isArray(out.sections)) out.sections = out.sections.filter((s) => !(s.type === 'grid' && s.cards && s.cards.length === 1 && s.cards[0].type === 'grid' && (s.cards[0].cards || []).length === 0));
  return { view: out, dropped: drop.size };
}

// Text: links to pages this board has are repointed; markdown links to pages it lacks keep only their words.
function fixText(o) {
  return mapStrings(o, (s) => {
    s = s.replace(/\[([^\]]*)\]\((\/[a-z0-9-]+(?:\/[a-z0-9-]*)?)\)/g, (m, txt, p) => (IS_LINK.test(p) && !mapPath(p)) ? txt : m);
    // Casa's top-bar menu (a button-card template): item('key','icon','/board/page',T('key')) joined by +.
    s = s.replace(/\+item\('[^']*','[^']*','(\/[a-z0-9-]+\/[a-z0-9-]*)',T\('[^']*'\)\)/g, (m, p) => (IS_LINK.test(p) && !mapPath(p)) ? '' : m);
    return s.replace(LINK, (m, b, p) => target(b, p) || m);
  });
}

function preview(P, S3, C) {
  const out = CLONE(P);
  const report = { dropped: 0 };
  out.views = out.views.map((v) => {
    v = CLONE(v);
    // A copied page's back arrow goes to this board's copy of its home board's weather page.
    const bp = typeof v.back_path === 'string' ? v.back_path.match(WHOLE) : null;
    if (bp) v.back_path = BOARD + '/' + (ORIGIN_WEATHER[bp[1]] || 'parents-room');
    replaceMenus(v); replaceNavbars(v);
    const r = fixTaps(v); report.dropped += r.dropped; v = fixText(r.view);
    if (!v.subview) delete v.back_path;
    return v;
  });
  // Solstice's air-con page, opened by the Parents' room tiles.
  const src = S3.views.find((x) => x.path === 'v2-parents-room');
  if (!src) throw new Error('Solstice has no v2-parents-room');
  let v2 = CLONE(src);
  replaceMenus(v2);
  const r2 = fixTaps(v2); report.dropped += r2.dropped; v2 = fixText(r2.view);
  v2.subview = true; v2.back_path = BOARD + '/parents-room';
  const i = out.views.findIndex((x) => x.path === 'v2-parents-room');
  if (i >= 0) out.views[i] = v2; else out.views.splice(1, 0, v2);
  // Casa's button templates for weather-rollback-2.
  out.button_card_templates = Object.assign({}, out.button_card_templates || {});
  for (const t of CASA_TEMPLATES) { if (!C.button_card_templates[t]) throw new Error('Casa has no template ' + t); out.button_card_templates[t] = CLONE(C.button_card_templates[t]); }
  const left = JSON.stringify(out).match(new RegExp(LINK.source, 'g'));
  if (left) throw new Error('Preview still links out: ' + [...new Set(left)].join(','));
  report.views = out.views.map((x) => x.path);
  return { config: out, report };
}

function templates(N) {
  const out = CLONE(N);
  for (const t of Object.values(out['navbar-templates'] || {})) {
    if (Array.isArray(t.routes)) t.routes = t.routes.filter((r) => !(r.url && IS_LINK.test(r.url)));
  }
  const left = JSON.stringify(out).match(new RegExp(LINK.source, 'g'));
  if (left) throw new Error('Template store still links out: ' + left.join(','));
  return out;
}

async function ownPagesPreview(conn, { save = false } = {}) {
  const get = (p) => conn.sendMessagePromise({ type: 'lovelace/config', url_path: p });
  const [P, N, S3, C] = await Promise.all(['solstice-room-preview', 'navbar-card-templates', 'casaray-v3', 'casa-v4'].map(get));
  const pv = preview(P, S3, C);
  const newN = templates(N);
  const result = { preview: pv.report, templateRoutes: Object.values(newN['navbar-templates']).map((t) => (t.routes || []).length) };
  if (save) {
    for (const [p, before, cfg] of [['solstice-room-preview', P, pv.config], ['navbar-card-templates', N, newN]]) {
      const now = await get(p); // re-read right before saving
      if (JSON.stringify(now) !== JSON.stringify(before)) throw new Error(p + ' changed while working; nothing saved for it');
      await conn.sendMessagePromise({ type: 'lovelace/config/save', url_path: p, config: cfg });
      const back = await get(p);
      result[p] = JSON.stringify(back) === JSON.stringify(cfg) ? 'saved, read back identical' : 'READ-BACK DIFFERS';
    }
  }
  return { result, newP: pv.config, newN };
}
