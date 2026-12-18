// Node checks for src/casaray_v3/cards/casaray-comfort-card.js (run by test_comfort_card.py).
// Plain asserts, no dependencies: the card's pure helpers, then whole renders against a
// stub hass, above all that a dark sensor is never drawn as a number.
"use strict";
const assert = require("assert");
const path = require("path");
const fs = require("fs");

const file = path.join(__dirname, "..", "..", "src", "casaray_v3", "cards", "casaray-comfort-card.js");
const C = require(file);

let n = 0;
function check(name, fn) {
  fn();
  n += 1;
}

check("reading", () => {
  for (const s of ["unavailable", "unknown", "", "None", "abc", "12a", null, undefined]) {
    assert.strictEqual(C.reading(s), null, String(s));
  }
  assert.strictEqual(C.reading("21.5"), 21.5);
  assert.strictEqual(C.reading("-3"), -3);
  assert.strictEqual(C.reading("0"), 0);
});

check("classify", () => {
  const k = (t, h) => C.classify(t, h, {}).kind;
  assert.strictEqual(k(null, 50), "unavailable");
  assert.strictEqual(k(21, 45), "comfortable");
  assert.strictEqual(k(13.2, 59), "cold");
  assert.strictEqual(k(29, 50), "warm");
  assert.strictEqual(k(21, 30), "dry");
  assert.strictEqual(k(21, 80), "humid");
  assert.strictEqual(k(13, 80), "mixed");
  assert.deepStrictEqual(C.classify(13, 80, {}).flags, ["cold", "humid"]);
  // no humidity reading: temperature alone decides
  assert.strictEqual(k(21, null), "comfortable");
  // edges are comfortable; thresholds are configurable
  assert.strictEqual(k(18, 35), "comfortable");
  assert.strictEqual(k(26, 65), "comfortable");
  assert.strictEqual(C.classify(19, null, { cold: 20 }).kind, "cold");
});

check("dayStats and historyPoints", () => {
  assert.deepStrictEqual(C.dayStats([]), { min: null, max: null, points: [] });
  const pts = C.historyPoints([
    { s: "20.8", lu: 100 }, { s: "unavailable", lu: 200 }, { s: "21.5", lu: 300 },
    { state: "unknown", last_updated: "2026-12-18T01:00:00Z" }, { s: "21.0", lu: 250 },
  ]);
  assert.strictEqual(pts.length, 3);
  const st = C.dayStats(pts);
  assert.strictEqual(st.min, 20.8);
  assert.strictEqual(st.max, 21.5);
  assert.deepStrictEqual(st.points.map((p) => p.t), [100000, 250000, 300000]);
});

check("gauge and paths", () => {
  assert.strictEqual(C.gaugeFraction(10, { min: 10, max: 35 }), 0);
  assert.strictEqual(C.gaugeFraction(35, { min: 10, max: 35 }), 1);
  assert.strictEqual(C.gaugeFraction(99, {}), 1);
  assert.strictEqual(C.gaugeFraction(null, {}), 0);
  assert.ok(C.arcPath(60, 60, 50, 135, 270).startsWith("M "));
  assert.strictEqual(C.sparkPath([{ t: 1, v: 1 }], 100, 26), "");
  assert.ok(C.sparkPath([{ t: 1, v: 1 }, { t: 2, v: 3 }], 100, 26).includes(" C "));
});

function hass(states, history) {
  const s = {};
  for (const [id, state, attrs] of states) {
    s[id] = { entity_id: id, state, attributes: Object.assign({ unit_of_measurement: id.includes("humid") ? "%" : "°C" }, attrs || {}) };
  }
  return {
    states: s,
    calls: [],
    callWS(msg) {
      this.calls.push(msg);
      return Promise.resolve(history || {});
    },
    callService() {
      throw new Error("the card must never call a service");
    },
  };
}

function render(config, h) {
  const card = new C.CasarayComfortCard();
  card.setConfig(config);
  card._root = { innerHTML: "" };
  card.hass = h;
  card._render();
  return { card, html: card._root.innerHTML };
}

const T = "sensor.room_temperature";
const H = "sensor.room_humidity";

check("live reading renders", () => {
  const { html } = render({ name: "Living room", temperature: T, humidity: H }, hass([[T, "21.24"], [H, "45.1"]]));
  assert.ok(html.includes(">21.2<"));
  assert.ok(html.includes(">45%"));
  assert.ok(!html.includes('class="chip"'), "a comfortable room shows no chip");
});

check("cold room shows its chip", () => {
  const { html } = render({ name: "Bedroom", temperature: T, humidity: H }, hass([[T, "13.2"], [H, "59"]]));
  assert.ok(html.includes('class="chip"') && html.includes("Cold"));
});

check("a dark temperature is never a number", () => {
  for (const dark of ["unavailable", "unknown"]) {
    const { html } = render({ name: "Kitchen", temperature: T, humidity: H }, hass([[T, dark], [H, "50"]]));
    assert.ok(html.includes("Unavailable"), dark);
    assert.ok(/class="temp dark">—</.test(html), dark);
    assert.ok(!html.includes('class="fill"'), "no gauge fill for a dark reading");
  }
  // missing from hass entirely
  const { html } = render({ name: "Gone", temperature: T }, hass([]));
  assert.ok(html.includes("Unavailable") && html.includes("—"));
});

check("a dark humidity says no data", () => {
  const { html } = render({ name: "Room", temperature: T, humidity: H }, hass([[T, "22"], [H, "unavailable"]]));
  assert.ok(html.includes("No data"));
  assert.ok(!/class="hv">\d/.test(html));
});

check("min and max are dashes with no history", () => {
  const { html } = render({ name: "Room", temperature: T }, hass([[T, "22"]]));
  assert.strictEqual((html.match(/<\/small>—/g) || []).length, 2);
});

check("min and max from recorded history", () => {
  const { card } = render({ name: "Room", temperature: T }, hass([[T, "22"]]));
  card._history = C.historyPoints([{ s: "20.8", lu: Date.now() / 1000 - 600 }, { s: "21.5", lu: Date.now() / 1000 - 60 }]);
  card._render();
  assert.ok(card._root.innerHTML.includes("</small>20.8°C"));
  assert.ok(card._root.innerHTML.includes("</small>21.5°C"));
  assert.ok(card._root.innerHTML.includes("<path d=\"M "));
});

check("second language", () => {
  const cfg = {
    name: "Living room", name_on: "客厅", temperature: T, humidity: H,
    language_entity: "input_boolean.lang", labels_on: { cold: "冷", humidity: "湿度" },
  };
  const on = render(cfg, hass([[T, "12"], [H, "50"], ["input_boolean.lang", "on"]])).html;
  assert.ok(on.includes("客厅") && on.includes("冷") && on.includes("湿度"));
  const off = render(cfg, hass([[T, "12"], [H, "50"], ["input_boolean.lang", "off"]])).html;
  assert.ok(off.includes("Living room") && off.includes("Cold"));
  const dark = render(cfg, hass([[T, "12"], [H, "50"], ["input_boolean.lang", "unavailable"]])).html;
  assert.ok(dark.includes("Living room"), "English when the switch is dark");
});

check("text is escaped", () => {
  const { html } = render({ name: "<img src=x onerror=1>", temperature: T }, hass([[T, "20"]]));
  assert.ok(!html.includes("<img"));
});

check("config errors", () => {
  const card = new C.CasarayComfortCard();
  assert.throws(() => card.setConfig({}));
  assert.throws(() => card.setConfig({ temperature: "nope" }));
  assert.throws(() => card.setConfig({ temperature: T, humidity: 5 }));
});

check("read-only", () => {
  const src = fs.readFileSync(file, "utf8");
  assert.ok(!/callService\s*\(/.test(src), "no service calls");
  assert.ok(!/fetch\s*\(|XMLHttpRequest/.test(src), "no network calls outside Home Assistant's own socket");
});

check("history request", async () => {
  const h = hass([[T, "20"]]);
  const card = new C.CasarayComfortCard();
  card.setConfig({ temperature: T });
  card._root = { innerHTML: "" };
  card.hass = h;
  assert.strictEqual(h.calls.length, 1);
  assert.strictEqual(h.calls[0].type, "history/history_during_period");
  assert.deepStrictEqual(h.calls[0].entity_ids, [T]);
});

console.log(`comfort card: ${n} checks passed`);
