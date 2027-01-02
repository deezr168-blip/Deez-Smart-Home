/* Run: node --test design/casaray-v3/deliveries/setup.test.mjs
   Mock boards only. Their shape follows the documented menu; the live shape must still pass Check. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { plan, unplan, install, undo, ROUTES } from './casaray-deliveries-setup.js';

const CARD = { language_entity: 'input_boolean.preview', front_door_path: '/casa-v4/camera-front-door', recipients: ['A'] };
const code = (b, lotto) => `[[[ const zh=false; const menuIds={${ROUTES.map((r, i) => `"${r}":"${String(i + 1).padStart(2, '0')}"`).join(',')}${lotto ? ',"lotto":"14"' : ''}}; const ic=i=>i; const item=(k,i,p,l)=>'<a href="'+p+'">'+menuIds[k]+' '+l+'</a>';\nreturn '<nav class="ml">'\n${ROUTES.map(r => `+item('${r}','x','/${b}/${r}',(zh?"<ruby>甲<rt>gaap3</rt></ruby>":"${r}"))`).join('')}${lotto ? `+item('lotto','x','/${b}/lotto',"Lotto")` : ''}\n+'</nav>'; ]]]`;
/* Same shape as the live boards read on 03/01/2027: header, then side menu and content. Some pages carry their own copy of the menu. */
const board = ({ b = 'casa-v4', lotto = false } = {}) => ({
  title: 'Mock', button_card_templates: { casa_menu: { custom_fields: { body: code(b, lotto) } } },
  views: [...ROUTES, 'camera-front-door'].map(path => ({ path, title: path, type: 'panel', subview: true, cards: [{ type: 'custom:mod-card', card: { type: 'vertical-stack', cards: [{ type: 'vertical-stack', cards: [
    { type: 'grid', cards: [{ type: 'custom:button-card', template: 'casa_menu', ...(path === 'bills' ? { custom_fields: { body: code(b, lotto) } } : {}) }] },
    { type: 'horizontal-stack', cards: [{ type: 'vertical-stack', cards: [{ type: 'custom:button-card', variables: { active: path === 'alerts' } }] }, { type: 'markdown', content: 'page ' + path }] }] }] } }] }))
});
const S = o => JSON.stringify(o), draw = s => Function(s.slice(3, -3))();

for (const lotto of [false, true]) test(`adds one page, and entry 15 last in every copy of the menu (Lotto ${lotto})`, () => {
  const before = board({ lotto }), same = S(before), { cfg, menus } = plan(before, 'casa-v4', CARD);
  assert.equal(S(before), same, 'the original is not touched'); assert.equal(menus, 2); assert.equal(cfg.views.length, before.views.length + 1);
  for (const body of [cfg.button_card_templates.casa_menu.custom_fields.body, cfg.views.find(v => v.path === 'bills').cards[0].card.cards[0].cards[0].cards[0].custom_fields.body]) {
    const html = draw(body); assert.ok(html.endsWith('<a href="/casa-v4/deliveries">15 Deliveries</a></nav>')); assert.equal(html.split('<a ').length - 1, ROUTES.length + 1 + lotto);
    assert.ok(draw(body.replace('zh=false', 'zh=true')).includes('15 <ruby>包裹<rt>baau1 gwo2</rt></ruby>'));
  }
  const page = cfg.views.at(-1), row = page.cards[0].card.cards[0].cards[1]; assert.equal(page.path, 'deliveries'); assert.ok(!S(row).includes('"active":true'));
  assert.deepEqual(row.cards[1], { type: 'vertical-stack', cards: [{ type: 'custom:casaray-deliveries-card', ...CARD }] });
});

test('undo gives back exactly the original board', () => {
  for (const lotto of [false, true]) { const b = board({ lotto }); assert.equal(S(unplan(plan(b, 'casa-v4', CARD).cfg, 'casa-v4').cfg), S(b)); }
});

test('running it twice changes nothing', () => {
  const once = plan(board(), 'casa-v4', CARD).cfg; assert.equal(plan(once, 'casa-v4', CARD).done, true);
});

test('it refuses boards and settings it does not understand', () => {
  const go = (f, c = CARD) => { const b = board(); f(b); return () => plan(b, 'casa-v4', c); };
  const body = (f) => b => { const m = b.button_card_templates.casa_menu.custom_fields; m.body = f(m.body); };
  assert.throws(go(b => { b.views = b.views.filter(v => v.path !== 'alerts'); }), /Alerts page/);
  assert.throws(go(body(s => s.replace('/casa-v4/weather', '/casa-v4/sky'))), /expected form/);
  assert.throws(go(body(s => s.replace('"13"', '"15"'))), /15/);
  assert.throws(go(b => { b.button_card_templates = {}; b.views.forEach(v => { delete v.cards[0].card.cards[0].cards[0].cards[0].custom_fields; }); }), /not found/);
  assert.throws(go(b => { b.pad = '包'.repeat(1400000); }), /too large/);
  assert.throws(go(b => b.views.push({ path: 'deliveries', cards: [] })), /already/);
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
