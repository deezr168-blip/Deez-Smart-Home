/* Run: node --test design/casaray-v3/deliveries/deliveries.test.mjs
   Every parcel and number here is made up. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { packName, unpackName, group, mask, when, viewState, esc, addParcel, TEXT, COURIERS, STATUS, steps, staleDays, scene, splitUrgent } from './casaray-deliveries-card.js';

test('a parcel name survives the round trip', () => {
  const name = packName({ who: 'A', courier: 'auspost', item: 'Running shoes' });
  assert.equal(name, 'A · Australia Post · Running shoes');
  assert.deepEqual(unpackName(name), { who: 'A', courier: 'auspost', item: 'Running shoes' });
});

test('an item containing the separator keeps all its words', () => {
  const name = packName({ who: 'B', courier: 'dhl', item: 'Cable · 2 m' });
  assert.deepEqual(unpackName(name), { who: 'B', courier: 'dhl', item: 'Cable · 2 m' });
});

test('a recipient containing the separator cannot shift the other parts', () => {
  const p = unpackName(packName({ who: 'A · B', courier: 'ups', item: 'Lamp' }));
  assert.equal(p.courier, 'ups');
  assert.equal(p.item, 'Lamp');
});

test('a name this page did not write is shown whole, with nothing guessed', () => {
  for (const raw of ['Birthday present', 'Shoes · red', 'A · Unknown Courier · Shoes'])
    assert.deepEqual(unpackName(raw), { who: '', courier: '', item: raw });
  for (const raw of [null, undefined, '', '  ']) assert.deepEqual(unpackName(raw), { who: '', courier: '', item: '' });
});

test('every published 17TRACK status has the right group', () => {
  const want = { 'In Transit': 'way', 'Ready to be Picked Up': 'collect', Undelivered: 'attention', Alert: 'attention', Expired: 'attention', Delivered: 'done', 'Not Found': 'waiting' };
  for (const [s, g] of Object.entries(want)) { assert.equal(group(s), g, s); assert.ok(STATUS[s], s); }
});

test('an unknown status is never shown as on the way or delivered', () => {
  for (const s of ['Unknown', 'Something new', '', null, undefined]) assert.equal(group(s), 'waiting');
});

test('only the last four characters of a number are ever shown', () => {
  assert.equal(mask('FAKE00001234'), '•••• 1234');
  for (const s of ['1234', '12', '', null, undefined]) assert.equal(mask(s), '');
});

test('a missing or 1970 time is not shown as a date', () => {
  for (const s of ['1970-01-01T00:00:00+00:00', undefined, null, '', 'nonsense']) assert.equal(when(s), null);
  assert.ok(when('2027-01-02T03:04:00+00:00') instanceof Date);
});

test('the five page states stay separate', () => {
  assert.equal(viewState({ loading: true }), 'loading');
  assert.equal(viewState({ entry: null }), 'notsetup');
  assert.equal(viewState({ entry: 'x', error: true, packages: [{}] }), 'unavailable');
  assert.equal(viewState({ entry: 'x', packages: null }), 'unavailable');
  assert.equal(viewState({ entry: 'x', packages: [] }), 'empty');
  assert.equal(viewState({ entry: 'x', packages: [{}] }), 'ready');
});

test('text from 17TRACK cannot become markup', () => {
  const out = esc('<img src=x onerror="alert(1)">&\'');
  assert.ok(!/[<>"']/.test(out));
  assert.equal(esc(null), '');
});

test('the progress line never claims more than the status says', () => {
  const at = s => { const x = steps(s); return [x.at, x.keys[1], x.keys[2], x.bad]; };
  assert.deepEqual(at('Not Found'), [0, 'way', 'done', false]);
  assert.deepEqual(at('Something new'), [0, 'way', 'done', false]);
  assert.deepEqual(at('In Transit'), [1, 'way', 'done', false]);
  assert.deepEqual(at('Ready to be Picked Up'), [2, 'way', 'collect', false]);
  assert.deepEqual(at('Delivered'), [2, 'way', 'done', false]);
  for (const s of ['Undelivered', 'Alert', 'Expired']) assert.deepEqual(at(s), [1, 'attention', 'done', true], s);
});

test('a parcel counts as quiet only after five full days, and never without a time', () => {
  const now = new Date('2027-01-10T12:00:00Z'), d = (timestamp, status = 'In Transit') => staleDays({ timestamp, status }, now);
  assert.equal(d('2027-01-05T12:00:00+00:00'), 5); assert.equal(d('2027-01-05T12:01:00+00:00'), 0); assert.equal(d('2027-01-02T12:00:00+00:00'), 8);
  assert.equal(d('2026-12-01T00:00:00+00:00', 'Delivered'), 0);
  for (const t of ['1970-01-01T00:00:00+00:00', undefined, null, '2027-01-12T00:00:00+00:00']) assert.equal(d(t), 0);
});

test('the main picture follows the most urgent parcel, or the chosen filter', () => {
  const P = (...s) => s.map(status => ({ status }));
  assert.equal(scene('ready', P('In Transit', 'Delivered', 'Alert', 'Ready to be Picked Up')), 'missed.webp');
  assert.equal(scene('ready', P('In Transit', 'Ready to be Picked Up')), 'locker.webp');
  assert.equal(scene('ready', P('Delivered', 'In Transit')), 'van.webp');
  assert.equal(scene('ready', P('Not Found')), 'doorstep-empty.webp');
  assert.equal(scene('ready', P('Delivered')), 'doorstep.webp');
  assert.equal(scene('ready', P('Alert', 'Delivered'), 'done'), 'opened.webp');
  for (const s of ['empty', 'loading', 'unavailable', 'notsetup']) assert.equal(scene(s, []), 'doorstep-empty.webp');
});

test('only parcels to collect or fix are made large', () => {
  const P = ['In Transit', 'Alert', 'Ready to be Picked Up', 'Not Found'].map(status => ({ status }));
  const { big, rest } = splitUrgent(P); assert.deepEqual(big.map(p => p.status), ['Alert', 'Ready to be Picked Up']); assert.equal(rest.length, 2);
});

const ask = { number: ' fake 0000 1234 ', who: 'A', courier: 'auspost', item: 'Shoes' };
const NAME = 'A · Australia Post · Shoes';

test('adding a parcel sends a tidy number and the packed name', async () => {
  const sent = [];
  const r = await addParcel({ ...ask, add: async (n, name) => sent.push([n, name]), list: async () => sent.length ? [{ tracking_number: 'FAKE00001234', friendly_name: NAME }] : [] });
  assert.deepEqual(sent, [['FAKE00001234', NAME]]);
  assert.equal(r, 'added');
});

test('a parcel that was added but not named says so', async () => {
  let n = 0;
  const r = await addParcel({ ...ask, add: async () => { n = 1; throw Error('x'); }, list: async () => n ? [{ tracking_number: 'FAKE00001234', friendly_name: null }] : [] });
  assert.equal(r, 'noname');
});

test('a failed add is not reported as added', async () => {
  assert.equal(await addParcel({ ...ask, add: async () => { throw Error('x'); }, list: async () => [] }), 'failed');
});

test('when the list cannot be read after adding, the result is unsure', async () => {
  let n = 0;
  const list = async () => { if (n) throw Error('x'); return []; };
  assert.equal(await addParcel({ ...ask, add: async () => { n = 1; }, list }), 'unsure');
});

test('a parcel already on the list is not added twice', async () => {
  let n = 0;
  const r = await addParcel({ ...ask, add: async () => n++, list: async () => [{ tracking_number: 'FAKE00001234', friendly_name: 'Old' }] });
  assert.equal(r, 'already'); assert.equal(n, 0);
});

test('a number that cannot be real is refused before anything is sent', async () => {
  let n = 0; const go = number => addParcel({ ...ask, number, add: async () => n++, list: async () => [] });
  for (const bad of ['', '123', 'https://example.com/track', 'A'.repeat(51)]) assert.equal(await go(bad), 'badnumber');
  assert.equal(n, 0);
});

/* Characters that exist only in Simplified script and could appear in this card's labels. */
const SIMPLIFIED = /[这个们来时会说对没还进过为产发经现点开关门见车东长问间题马鸟鱼龙书买卖读写电话语请谢讯单号码运输递达处检连选择项补联系报错误网络账户设备归档历记录预计览显标签别种类费万亿块钱华国务员邮图数据]/;

test('every label exists in both languages, in Traditional script with Jyutping', () => {
  assert.deepEqual(Object.keys(TEXT.zh).sort(), Object.keys(TEXT.en).sort());
  for (const [k, v] of Object.entries(TEXT.zh)) {
    assert.ok(Array.isArray(v) && v.length === 2, k);
    const [han, jp] = v;
    assert.ok(!SIMPLIFIED.test(han), `${k} has a Simplified character: ${han}`);
    const chars = han.match(/[\u3400-\u9fff]/g) || [], syll = jp.match(/[a-z]+[1-6]/g) || [];
    assert.equal(syll.length, chars.length, `${k}: ${han} / ${jp}`);
  }
  for (const [k, v] of Object.entries(TEXT.en)) assert.ok(v && !/[\u3400-\u9fff]/.test(v), k);
});

test('courier names are unique, so a saved name always maps back to one courier', () => {
  const names = Object.values(COURIERS).map(c => c.name);
  assert.equal(new Set(names).size, names.length);
  assert.ok(COURIERS.other);
});
