/* Run: node --test design/casaray-v3/deliveries/setup.test.mjs
   Mock boards only. Their shape follows the documented menu; the live shape must still pass Check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { plan, unplan, install, undo, ROUTES } from './casaray-deliveries-setup.js';

const LABEL = { home: 'Home', weather: 'Weather', 'rubbish-collection': 'Bin Day', bills: 'Bills', family: 'Family', rooms: 'Rooms', climate: 'Climate', security: 'Security', entertainment: 'Entertainment', energy: 'Energy', 'house-health': 'House Health', automations: 'Automations', alerts: 'Alerts' };
const ZH = { ruby: '<ruby>自<rt>zi6</rt></ruby><ruby>動<rt>dung6</rt></ruby>', plain: '自動', none: '' };
const CARD = { language_entity: 'input_boolean.preview', front_door_path: '/casa-v4/camera-front-door', recipients: ['A'] };
const entry = (b, r, i, zh, on) => ({ type: 'custom:button-card', name: `[[[ return '${String(i + 1).padStart(2, '0')} ${LABEL[r]}' ]]]`, label: ZH[zh], tap_action: { action: 'navigate', navigation_path: `/${b}/${r}` }, styles: { card: [{ background: on ? '#5aa9ff' : 'none' }] } });
const board = ({ b = 'casa-v4', zh = 'ruby', lotto = false } = {}) => ({
  title: 'Mock', views: [...ROUTES, ...Array.from({ length: 29 }, (_, i) => 'room-' + i), 'camera-front-door'].map(path => ({
    path, title: path, type: 'panel', cards: [{ type: 'custom:layout-card', cards: [
      { type: 'vertical-stack', cards: [...ROUTES.map((r, i) => entry(b, r, i, zh, r === path)), ...(lotto ? [{ type: 'custom:button-card', name: '14 The Lotto', tap_action: { action: 'navigate', navigation_path: `/${b}/lotto` } }] : [])] },
      { type: 'markdown', content: 'page ' + path }] }] }))
});
const S = o => JSON.stringify(o), menu = v => v.cards[0].cards[0].cards;

for (const lotto of [false, true]) for (const zh of ['ruby', 'plain', 'none']) test(`adds one page and entry 15 last (Lotto ${lotto}, Chinese ${zh})`, () => {
  const before = board({ lotto, zh }), copy = S(before), { cfg, pages } = plan(before, 'casa-v4', CARD);
  assert.equal(S(before), copy, 'the original is not touched');
  assert.equal(cfg.views.length, before.views.length + 1); assert.equal(pages, before.views.length);
  for (const v of cfg.views) { const e = menu(v).at(-1); assert.match(S(e), /15 Deliveries/); assert.match(S(e), /\/casa-v4\/deliveries"/); assert.equal(menu(v).filter(c => S(c).includes('/deliveries')).length, 1); }
  const e = S(menu(cfg.views[0]).at(-1));
  if (zh === 'ruby') assert.ok(e.includes('<ruby>包<rt>baau1</rt></ruby><ruby>裹<rt>gwo2</rt></ruby>') && !/自|動|zi6|dung6/.test(e));
  if (zh === 'plain') assert.ok(e.includes('"包裹"'));
  const page = cfg.views.at(-1); assert.equal(page.path, 'deliveries');
  assert.deepEqual(page.cards[0].cards[1], { type: 'vertical-stack', cards: [{ type: 'custom:casaray-deliveries-card', ...CARD }] });
});

test('undo gives back exactly the original board', () => {
  for (const lotto of [false, true]) { const b = board({ lotto }); assert.equal(S(unplan(plan(b, 'casa-v4', CARD).cfg, 'casa-v4').cfg), S(b)); }
});

test('running it twice changes nothing', () => {
  const once = plan(board(), 'casa-v4', CARD).cfg; assert.equal(plan(once, 'casa-v4', CARD).done, true);
});

test('it refuses boards and settings it does not understand', () => {
  const go = (f, c = CARD) => { const b = board(); f(b); return () => plan(b, 'casa-v4', c); };
  assert.throws(go(b => { b.views = b.views.slice(0, 5); }, { ...CARD, front_door_path: '' }), /pages/);
  assert.throws(go(b => b.views.push({ path: 'deliveries', cards: [] })), /already/);
  assert.throws(go(b => b.views.forEach(v => menu(v).forEach(c => { c.label = '自動 zi6 dung6'; }))), /copied safely/);
  assert.throws(go(() => {}, { ...CARD, language_entity: '' }), /language/);
  assert.throws(go(() => {}, { ...CARD, front_door_path: '/casa-v4/nowhere' }), /front door/);
});

test('undo leaves a page of the same name alone when it is not ours', () => {
  const b = board(); b.views.push({ path: 'deliveries', cards: [{ type: 'markdown', content: 'mine' }] });
  assert.equal(S(unplan(b, 'casa-v4').cfg), S(b));
});

/* A stand-in for Home Assistant's dashboard storage. */
const fake = ({ corrupt } = {}) => {
  const db = { 'casa-v4': board(), 'casaray-ipad': board({ b: 'casaray-ipad' }) }, res = []; let n = 0;
  return { db, res, callWS: async m => {
    if (m.type === 'lovelace/config') return structuredClone(db[m.url_path]);
    if (m.type === 'lovelace/config/save') { db[m.url_path] = structuredClone(m.config); if (corrupt && !n++) db[m.url_path].views.pop(); return; }
    if (m.type === 'lovelace/resources') return structuredClone(res);
    if (m.type === 'lovelace/resources/create') return res.push({ id: 'r' + res.length, url: m.url });
    if (m.type === 'lovelace/resources/delete') return res.splice(res.findIndex(r => r.id === m.resource_id), 1);
    throw Error(m.type);
  } };
};
const IPAD = { ...CARD, front_door_path: '/casaray-ipad/camera-front-door' };

test('installing one board never touches the other', async () => {
  const h = fake(), other = S(h.db['casaray-ipad']), seen = S(h.db['casa-v4']);
  await install(h, 'casa-v4', CARD, seen, () => {});
  assert.equal(h.db['casa-v4'].views.at(-1).path, 'deliveries'); assert.equal(S(h.db['casaray-ipad']), other); assert.equal(h.res.length, 1);
});

test('a board edited since Check is not saved over', async () => {
  const h = fake(), seen = S(h.db['casa-v4']); h.db['casa-v4'].title = 'edited'; const now = S(h.db['casa-v4']);
  await assert.rejects(install(h, 'casa-v4', CARD, seen, () => {}), /edited/); assert.equal(S(h.db['casa-v4']), now); assert.equal(h.res.length, 0);
});

test('a save that reads back wrong is put back, and the card file is removed', async () => {
  const h = fake({ corrupt: true }), seen = S(h.db['casa-v4']);
  await assert.rejects(install(h, 'casa-v4', CARD, seen, () => {}), /did not save/); assert.equal(S(h.db['casa-v4']), seen); assert.equal(h.res.length, 0);
});

test('undo on one board keeps the card file while the other still uses it', async () => {
  const h = fake(), a = S(h.db['casa-v4']), b = S(h.db['casaray-ipad']);
  await install(h, 'casa-v4', CARD, a, () => {}); await install(h, 'casaray-ipad', IPAD, b, () => {});
  assert.equal(h.res.length, 1);
  await undo(h, 'casaray-ipad'); assert.equal(h.res.length, 1); assert.equal(S(h.db['casaray-ipad']), b);
  await undo(h, 'casa-v4'); assert.equal(h.res.length, 0); assert.equal(S(h.db['casa-v4']), a);
});
