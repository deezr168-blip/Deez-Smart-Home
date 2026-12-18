// Own pages for Atlas Ledger and CasaRay · Living House (19/12/2026).
//
// Owner rule, 18/12/2026: "Each board should have its own same build for each page they
// shouldnt be pullung page from othrr build". Atlas Ledger linked to two Solstice
// (casaray-v3) bills pages and back to Atlas (halo-preview-pc); Living House linked to six
// Atlas pages and to Solstice's home. This copies the borrowed pages into each board and
// repoints every link to the board's own copy.
//
// Run in the browser console of a signed-in Home Assistant tab (admin), after saving the
// rollback copies:
//   rollback-own-pages-atlas-ledger-19-12, rollback-own-pages-living-house-19-12
// Usage:
//   const r = await ownPages(conn, {save: false});   // dry run, returns the new configs
//   const r = await ownPages(conn, {save: true});    // re-reads each board, saves, reads back
// Running it again is safe: views already copied are replaced by a fresh copy, and links
// that already point at the board's own pages are left alone.

const CLONE = (o) => JSON.parse(JSON.stringify(o));

function walk(o, fn) {
  if (Array.isArray(o)) { o.forEach((x) => walk(x, fn)); return; }
  if (o && typeof o === 'object') { fn(o); for (const k in o) walk(o[k], fn); }
}

// Replace strings everywhere (keys untouched).
function mapStrings(o, fn) {
  if (typeof o === 'string') return fn(o);
  if (Array.isArray(o)) return o.map((x) => mapStrings(x, fn));
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = mapStrings(o[k], fn); return r; }
  return o;
}

// Drop Atlas's left rail (navbar-card): it is Atlas's own menu and every route in it
// points at Atlas pages.
function stripRail(o) {
  if (Array.isArray(o)) return o.filter((x) => !(x && x.type === 'custom:navbar-card')).map(stripRail);
  if (o && typeof o === 'object') { const r = {}; for (const k in o) r[k] = stripRail(o[k]); return r; }
  return o;
}

const ZH = "states['input_boolean.halo_pc_chinese'] && states['input_boolean.halo_pc_chinese'].state === 'on'";

// ---------------- Atlas Ledger ----------------
function ledger(L, S) {
  const BOARD = '/atlas-ledger';
  const COPY = ['bills-water', 'bills-subscriptions'];
  const out = CLONE(L);
  const home = out.views[0];

  // The Ledger's own button look, taken from its existing "Back to Atlas PC" button.
  let backStyle = null;
  walk(home, (o) => {
    if (Array.isArray(o.cards)) {
      const i = o.cards.findIndex((c) => c && c.tap_action && c.tap_action.navigation_path === '/halo-preview-pc');
      if (i >= 0) { backStyle = CLONE(o.cards[i]); o.cards.splice(i, 1); }
    }
  });
  if (!backStyle) backStyle = { type: 'custom:button-card', icon: 'mdi:arrow-left', show_state: false, layout: 'icon_name' };
  const backButton = Object.assign(CLONE(backStyle), {
    name: `[[[ return (${ZH}) ? '返回賬本 · Fǎnhuí zhàngběn' : 'Back to Ledger'; ]]]`,
    icon: 'mdi:arrow-left',
    tap_action: { action: 'navigate', navigation_path: BOARD + '/home' },
    grid_options: { columns: 'full', rows: 'auto' },
  });

  // Links on the Ledger's home cards.
  const fix = (s) => s.replace(/\/casaray-v3\/(bills-water|bills-subscriptions)(?![a-z0-9-])/g, BOARD + '/$1');
  out.views[0] = mapStrings(home, fix);

  for (const p of COPY) {
    const src = S.views.find((v) => v.path === p);
    if (!src) throw new Error('Solstice has no view ' + p);
    let v = CLONE(src);
    // Solstice's bills menu lists its 11 bills pages; the Ledger has only these two.
    walk(v, (o) => {
      if (Array.isArray(o.cards)) o.cards = o.cards.map((c) => (c && c.template === 'halo_pc_bills_navigation') ? CLONE(backButton) : c);
    });
    // Other Solstice pages (the weather page): open the card's own details instead.
    walk(v, (o) => {
      for (const k of ['tap_action', 'hold_action', 'double_tap_action']) {
        const a = o[k];
        if (a && a.action === 'navigate' && typeof a.navigation_path === 'string' && a.navigation_path.startsWith('/casaray-v3/')) {
          const target = a.navigation_path.split('/')[2];
          if (COPY.includes(target)) a.navigation_path = BOARD + '/' + target;
          else o[k] = { action: 'more-info' };
        }
      }
    });
    v = mapStrings(v, (s) => fix(s).replace(/HALO \/ MONEY/g, 'LEDGER / MONEY'));
    v.subview = true;
    v.back_path = BOARD + '/home';
    const i = out.views.findIndex((x) => x.path === p);
    if (i >= 0) out.views[i] = v; else out.views.push(v);
  }
  const left = JSON.stringify(out).match(/\/(casaray-v3|halo-preview-pc|halo-preview-ipad|casa-v4|casaray-living-house)(?![a-z0-9-])/g);
  if (left) throw new Error('Ledger still links out: ' + left.join(','));
  return out;
}

// ---------------- CasaRay · Living House ----------------
function livingHouse(H, A) {
  const BOARD = '/casaray-living-house';
  const out = CLONE(H);
  const own = new Set(out.views.map((v) => v.path));
  const START = ['house-map', 'energy', 'dining', 'garage', 'ray-bedroom', 'parents-room'];

  // Every Atlas page reachable from the six, without the rail. Atlas's Home maps to the
  // Living House's own Home, so the copy stops there.
  const atlasView = (p) => A.views.find((v) => v.path === p);
  const links = (v) => [...new Set((JSON.stringify(stripRail(v)).match(/\/halo-preview-pc\/[a-z0-9-]+/g) || []).map((x) => x.split('/')[2]))];
  const copy = []; const queue = [...START];
  while (queue.length) {
    const p = queue.shift();
    if (p === 'home' || copy.includes(p)) continue;
    const v = atlasView(p);
    if (!v) throw new Error('Atlas has no view ' + p);
    if (own.has(p) && !START.includes(p)) throw new Error('Path clash on ' + p);
    copy.push(p);
    links(v).forEach((x) => queue.push(x));
  }

  const repoint = (s) => s
    .replace(/\/halo-preview-pc\/([a-z0-9-]+)/g, (m, p) => (p === 'home' || copy.includes(p)) ? BOARD + '/' + p : m)
    .replace(/\/halo-preview-pc\/(?![a-z0-9-])/g, BOARD + '/')
    .replace(/\/halo-preview-pc(?![a-z0-9\/-])/g, BOARD);

  for (const p of copy) {
    let v = mapStrings(stripRail(CLONE(atlasView(p))), repoint);
    v.subview = true;
    if (!v.back_path) v.back_path = BOARD + '/home';
    const i = out.views.findIndex((x) => x.path === p);
    if (i >= 0) out.views[i] = v; else out.views.push(v);
  }

  // The house card's menu and side panels.
  walk(out.views[0], (o) => {
    if (Array.isArray(o.nav)) o.nav = o.nav.filter((n) => !(n.navigate && n.navigate.startsWith('/casaray-v3')));
  });
  out.views[0] = mapStrings(out.views[0], repoint);

  const left = JSON.stringify(out).match(/\/(casaray-v3|halo-preview-pc|halo-preview-ipad|casa-v4|atlas-ledger)(?![a-z0-9-])/g);
  if (left) throw new Error('Living House still links out: ' + left.join(','));
  return { config: out, copied: copy };
}

async function ownPages(conn, { save = false } = {}) {
  const get = (p) => conn.sendMessagePromise({ type: 'lovelace/config', url_path: p });
  const [L, S, H, A] = await Promise.all(['atlas-ledger', 'casaray-v3', 'casaray-living-house', 'halo-preview-pc'].map(get));
  const newL = ledger(L, S);
  const lh = livingHouse(H, A);
  const result = { ledgerViews: newL.views.map((v) => v.path), livingHouseViews: lh.config.views.map((v) => v.path), copied: lh.copied };
  if (save) {
    for (const [p, before, cfg] of [['atlas-ledger', L, newL], ['casaray-living-house', H, lh.config]]) {
      const now = await get(p); // re-read right before saving
      if (JSON.stringify(now) !== JSON.stringify(before)) throw new Error(p + ' changed while working; nothing saved for it');
      await conn.sendMessagePromise({ type: 'lovelace/config/save', url_path: p, config: cfg });
      const back = await get(p);
      result[p] = JSON.stringify(back) === JSON.stringify(cfg) ? 'saved, read back identical' : 'READ-BACK DIFFERS';
    }
  }
  return { result, newL, newH: lh.config };
}
