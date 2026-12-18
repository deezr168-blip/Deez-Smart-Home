/*
 * CasaRay comfort card (custom:casaray-comfort-card)
 *
 * Calm room-comfort monitoring: temperature with optional humidity from ordinary
 * sensor entities, a circular gauge, today's min and max with a small trend line,
 * and a state chip for Cold, Warm, Dry, Humid, a mix of two, or Unavailable.
 * It reads sensors only. It has no climate controls and calls no service.
 *
 * Honesty rules (AGENTS.md section 7):
 *  - a reading that is unavailable, unknown or not a number is never drawn as a
 *    number: the gauge goes grey, the value reads as a dash and the chip says so;
 *  - min and max come only from readings Home Assistant actually recorded today,
 *    and read as a dash when there are none;
 *  - a comfortable room shows no chip, so the chip only appears when there is
 *    something to notice.
 *
 * Config (only `temperature` is required):
 *   type: custom:casaray-comfort-card
 *   name: Living room
 *   icon: mdi:sofa-outline
 *   temperature: sensor.living_room_temperature
 *   humidity: sensor.living_room_humidity        # optional
 *   thresholds: {cold: 18, warm: 26, dry: 35, humid: 65}
 *   gauge: {min: 10, max: 35}                      # the arc's range, in the sensor's unit
 *   show_trend: true
 *   labels: {cold: Cold, ...}                      # any subset of DEFAULT_LABELS
 *   colors: {cold: '#5aa9e6', ...}                 # any subset of DEFAULT_COLORS
 *   language_entity: input_boolean.chinese_dashboard   # optional second language
 *   name_on: 客厅                                   # name while language_entity is 'on'
 *   labels_on: {cold: 冷, ...}                      # labels while language_entity is 'on'
 */

const VERSION = "1.0.0";

const DEFAULT_THRESHOLDS = { cold: 18, warm: 26, dry: 35, humid: 65 };
const DEFAULT_GAUGE = { min: 10, max: 35 };
const DEFAULT_LABELS = {
  cold: "Cold",
  warm: "Warm",
  dry: "Dry",
  humid: "Humid",
  comfortable: "Comfortable",
  unavailable: "Unavailable",
  humidity: "Humidity",
  min: "Min",
  max: "Max",
  no_data: "No data",
};
const DEFAULT_COLORS = {
  cold: "#5aa9e6",
  warm: "#f0a73a",
  dry: "#e3b55b",
  humid: "#4fb7c9",
  comfortable: "#4fd1b5",
  unavailable: "var(--disabled-text-color, #7a8088)",
};
const DARK_STATES = new Set(["unavailable", "unknown", "none", ""]);
const ARC_START = 135; // degrees, clockwise from 3 o'clock
const ARC_SWEEP = 270;

/** A sensor state as a finite number, or null for anything that is not a real reading. */
function reading(state) {
  if (state === null || state === undefined) return null;
  const s = String(state).trim();
  if (DARK_STATES.has(s.toLowerCase())) return null;
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/**
 * The room's state from its readings.
 * Returns {kind, flags}: kind is 'unavailable', 'comfortable', 'mixed' or one flag;
 * flags lists what is out of range ('cold'/'warm', then 'dry'/'humid').
 * Humidity only counts when it is a real reading; a missing humidity never makes a
 * room 'comfortable' on its own, temperature decides that.
 */
function classify(temp, hum, thresholds) {
  const t = Object.assign({}, DEFAULT_THRESHOLDS, thresholds || {});
  if (temp === null || temp === undefined) return { kind: "unavailable", flags: [] };
  const flags = [];
  if (temp < t.cold) flags.push("cold");
  else if (temp > t.warm) flags.push("warm");
  if (hum !== null && hum !== undefined) {
    if (hum < t.dry) flags.push("dry");
    else if (hum > t.humid) flags.push("humid");
  }
  if (flags.length === 0) return { kind: "comfortable", flags };
  if (flags.length === 1) return { kind: flags[0], flags };
  return { kind: "mixed", flags };
}

/** Today's recorded readings: [{t: epoch ms, v: number}] → {min, max, points} (min/max null when empty). */
function dayStats(points) {
  const real = (points || []).filter((p) => p && Number.isFinite(p.v) && Number.isFinite(p.t));
  real.sort((a, b) => a.t - b.t);
  if (real.length === 0) return { min: null, max: null, points: [] };
  let min = Infinity;
  let max = -Infinity;
  for (const p of real) {
    if (p.v < min) min = p.v;
    if (p.v > max) max = p.v;
  }
  return { min, max, points: real };
}

/** History API rows ({s, lu} minimal response or {state, last_updated}) → points, dark states dropped. */
function historyPoints(rows) {
  const out = [];
  for (const r of rows || []) {
    const v = reading(r.s !== undefined ? r.s : r.state);
    if (v === null) continue;
    let t = r.lu !== undefined ? r.lu * 1000 : Date.parse(r.last_updated || r.last_changed);
    if (!Number.isFinite(t)) continue;
    out.push({ t, v });
  }
  return out;
}

/** Where a value sits on the gauge, 0..1, clamped. */
function gaugeFraction(value, gauge) {
  const g = Object.assign({}, DEFAULT_GAUGE, gauge || {});
  if (value === null || value === undefined || !(g.max > g.min)) return 0;
  return Math.min(1, Math.max(0, (value - g.min) / (g.max - g.min)));
}

function polar(cx, cy, r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

/** SVG arc path from `fromDeg` sweeping `sweep` degrees clockwise. */
function arcPath(cx, cy, r, fromDeg, sweep) {
  const s = Math.max(0, Math.min(359.99, sweep));
  const [x1, y1] = polar(cx, cy, r, fromDeg);
  const [x2, y2] = polar(cx, cy, r, fromDeg + s);
  const large = s > 180 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * A smooth trend line through the day's points, scaled into w×h, x by time from
 * `start` to `end`. Returns '' with fewer than two points (nothing honest to draw).
 */
function sparkPath(points, w, h, start, end) {
  if (!points || points.length < 2) return "";
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of points) {
    lo = Math.min(lo, p.v);
    hi = Math.max(hi, p.v);
  }
  const span = hi - lo || 1;
  const t0 = start !== undefined ? start : points[0].t;
  const t1 = end !== undefined ? end : points[points.length - 1].t;
  const tspan = t1 - t0 || 1;
  const pad = 2;
  const xy = points.map((p) => [
    ((p.t - t0) / tspan) * w,
    pad + (1 - (p.v - lo) / span) * (h - 2 * pad),
  ]);
  let d = `M ${xy[0][0].toFixed(1)} ${xy[0][1].toFixed(1)}`;
  for (let i = 1; i < xy.length; i++) {
    const [px, py] = xy[i - 1];
    const [x, y] = xy[i];
    const mx = (px + x) / 2;
    d += ` C ${mx.toFixed(1)} ${py.toFixed(1)} ${mx.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

function esc(text) {
  return String(text === null || text === undefined ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmt(value, digits) {
  return value === null || value === undefined ? "—" : Number(value).toFixed(digits);
}

/** Midnight today in the browser's time zone, as epoch ms. */
function startOfDay(now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

const Base = typeof HTMLElement !== "undefined" ? HTMLElement : class {};

class CasarayComfortCard extends Base {
  static getStubConfig(hass) {
    const states = (hass && hass.states) || {};
    const pick = (cls) =>
      Object.keys(states).find(
        (id) => id.startsWith("sensor.") && (states[id].attributes || {}).device_class === cls
      );
    const cfg = { name: "Room", temperature: pick("temperature") || "sensor.temperature" };
    const hum = pick("humidity");
    if (hum) cfg.humidity = hum;
    return cfg;
  }

  setConfig(config) {
    if (!config || typeof config.temperature !== "string" || !config.temperature.includes(".")) {
      throw new Error("casaray-comfort-card: set `temperature` to a sensor entity");
    }
    if (config.humidity !== undefined && (typeof config.humidity !== "string" || !config.humidity.includes("."))) {
      throw new Error("casaray-comfort-card: `humidity` must be a sensor entity");
    }
    this._config = Object.assign({ show_trend: true }, config);
    this._history = null;
    this._historyAt = 0;
    this._historyFor = null;
    if (this._root) this._render();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    const watched = [this._config.temperature, this._config.humidity, this._config.language_entity].filter(Boolean);
    const changed = !old || watched.some((id) => !old.states || old.states[id] !== hass.states[id]);
    this._maybeFetchHistory(changed);
    if (changed) this._render();
  }

  connectedCallback() {
    if (!this._root) {
      this._root = this.attachShadow ? this.attachShadow({ mode: "open" }) : this;
    }
    this._render();
    if (this._timer) clearInterval(this._timer);
    this._timer = setInterval(() => this._maybeFetchHistory(false), 60 * 1000);
  }

  disconnectedCallback() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 6, rows: 4, min_columns: 4, min_rows: 4 };
  }

  _second() {
    const id = this._config.language_entity;
    return Boolean(id && this._hass && this._hass.states[id] && this._hass.states[id].state === "on");
  }

  _labels() {
    const l = Object.assign({}, DEFAULT_LABELS, this._config.labels || {});
    return this._second() ? Object.assign(l, this._config.labels_on || {}) : l;
  }

  _maybeFetchHistory(stateChanged) {
    if (!this._hass || !this._config || this._config.show_trend === false) return;
    if (typeof this._hass.callWS !== "function") return;
    const now = Date.now();
    const day = startOfDay(now);
    const stale = !this._history || this._historyFor !== day || now - this._historyAt > 10 * 60 * 1000;
    if (!stale) {
      // keep today's line moving between fetches with the reading just seen
      if (stateChanged) {
        const st = this._hass.states[this._config.temperature];
        const v = st ? reading(st.state) : null;
        if (v !== null) this._history.push({ t: now, v });
      }
      return;
    }
    if (this._fetching) return;
    this._fetching = true;
    const entity = this._config.temperature;
    this._hass
      .callWS({
        type: "history/history_during_period",
        start_time: new Date(day).toISOString(),
        end_time: new Date(now).toISOString(),
        entity_ids: [entity],
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      })
      .then((res) => {
        this._history = historyPoints((res || {})[entity]);
        this._historyAt = now;
        this._historyFor = day;
      })
      .catch(() => {
        this._history = [];
        this._historyAt = now;
        this._historyFor = day;
      })
      .finally(() => {
        this._fetching = false;
        this._render();
      });
  }

  _render() {
    if (!this._root || !this._config) return;
    const c = this._config;
    const L = this._labels();
    const colors = Object.assign({}, DEFAULT_COLORS, c.colors || {});
    const states = (this._hass && this._hass.states) || {};
    const tState = states[c.temperature];
    const hState = c.humidity ? states[c.humidity] : undefined;
    const temp = tState ? reading(tState.state) : null;
    const hum = hState ? reading(hState.state) : null;
    const unit = (tState && tState.attributes && tState.attributes.unit_of_measurement) || "°C";
    const status = classify(temp, hum, c.thresholds);
    const name = (this._second() && c.name_on) || c.name || (tState && tState.attributes.friendly_name) || c.temperature;
    const icon = c.icon || "mdi:thermometer";

    const accent = status.kind === "unavailable" ? colors.unavailable
      : status.kind === "comfortable" ? colors.comfortable
      : colors[status.flags[0]];
    const chipText = status.kind === "comfortable" ? ""
      : status.kind === "unavailable" ? L.unavailable
      : status.flags.map((f) => L[f]).join(" · ");
    const chipIcon = status.kind === "unavailable" ? "mdi:lan-disconnect"
      : status.flags[0] === "cold" ? "mdi:snowflake"
      : status.flags[0] === "warm" ? "mdi:white-balance-sunny"
      : status.flags[0] === "dry" ? "mdi:water-off-outline"
      : "mdi:water-percent";

    // gauge
    const cx = 60, cy = 60, r = 50;
    const frac = gaugeFraction(temp, c.gauge);
    const track = arcPath(cx, cy, r, ARC_START, ARC_SWEEP);
    const fill = temp === null ? "" : arcPath(cx, cy, r, ARC_START, Math.max(0.5, frac * ARC_SWEEP));
    const [dx, dy] = polar(cx, cy, r, ARC_START + frac * ARC_SWEEP);

    // today's min / max and trend
    const now = Date.now();
    const stats = dayStats(this._history || []);
    const showTrend = c.show_trend !== false;
    const line = showTrend ? sparkPath(stats.points, 100, 26, startOfDay(now), now) : "";

    const humRow = c.humidity
      ? `<div class="hum${hum === null ? " dark" : ""}">
           <ha-icon icon="mdi:water"></ha-icon>
           <span class="hv">${hum === null ? esc(L.no_data) : esc(fmt(hum, 0)) + "%"}</span>
         </div>
         <div class="hl">${esc(L.humidity)}</div>`
      : "";

    const aria = temp === null
      ? `${name}: ${L.unavailable}`
      : `${name}: ${fmt(temp, 1)} ${unit}${c.humidity ? `, ${L.humidity} ${hum === null ? L.no_data : fmt(hum, 0) + "%"}` : ""}${chipText ? `, ${chipText}` : ""}`;

    this._root.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { height: 100%; box-sizing: border-box; padding: 14px 16px 12px; display: flex;
                  flex-direction: column; overflow: hidden; }
        .top { display: flex; align-items: center; gap: 8px; min-height: 28px; }
        .top ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); flex: none; }
        .name { font-weight: 600; font-size: 15px; color: var(--primary-text-color); flex: 1;
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .chip { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 999px;
                font-size: 12px; font-weight: 600; white-space: nowrap; color: var(--accent);
                background: color-mix(in srgb, var(--accent) 16%, transparent);
                border: 1px solid color-mix(in srgb, var(--accent) 35%, transparent); }
        .chip ha-icon { --mdc-icon-size: 14px; color: var(--accent); }
        .gauge { position: relative; width: min(100%, 190px); aspect-ratio: 1 / 0.86; margin: 4px auto 0; }
        .gauge svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
        .track { stroke: var(--divider-color, rgba(255,255,255,0.14)); }
        .fill { stroke: var(--accent); }
        .centre { position: absolute; inset: 0 0 8% 0; display: flex; flex-direction: column;
                  align-items: center; justify-content: center; }
        .temp { font-size: clamp(30px, 9vw, 44px); font-weight: 500; line-height: 1;
                color: var(--primary-text-color); letter-spacing: -0.5px; }
        .temp.dark { color: var(--disabled-text-color, #7a8088); }
        .unit { font-size: 13px; color: var(--secondary-text-color); margin-top: 2px; }
        .hum { display: flex; align-items: center; gap: 3px; margin-top: 8px; font-size: 16px; font-weight: 600;
               color: var(--primary-text-color); }
        .hum ha-icon { --mdc-icon-size: 15px; color: ${esc(colors.humid)}; }
        .hum.dark, .hum.dark ha-icon { color: var(--disabled-text-color, #7a8088); font-weight: 500; font-size: 13px; }
        .hl { font-size: 11px; color: var(--secondary-text-color); }
        .foot { display: grid; grid-template-columns: auto 1fr auto; align-items: end; gap: 8px; margin-top: auto; }
        .mm { display: flex; flex-direction: column; font-size: 13px; font-weight: 600; color: var(--primary-text-color); }
        .mm.r { text-align: right; }
        .mm small { font-size: 10px; font-weight: 400; color: var(--secondary-text-color); }
        .trend { width: 100%; height: 26px; }
        .trend path { fill: none; stroke: var(--secondary-text-color); stroke-width: 1.5; opacity: 0.75; }
      </style>
      <ha-card style="--accent:${esc(accent)}" role="img" aria-label="${esc(aria)}">
        <div class="top">
          <ha-icon icon="${esc(icon)}"></ha-icon>
          <div class="name">${esc(name)}</div>
          ${chipText ? `<span class="chip"><ha-icon icon="${chipIcon}"></ha-icon>${esc(chipText)}</span>` : ""}
        </div>
        <div class="gauge">
          <svg viewBox="0 0 120 104" aria-hidden="true">
            <path class="track" d="${track}" fill="none" stroke-width="3" stroke-linecap="round"></path>
            ${fill ? `<path class="fill" d="${fill}" fill="none" stroke-width="3.5" stroke-linecap="round"></path>
            <circle cx="${dx.toFixed(2)}" cy="${dy.toFixed(2)}" r="4" fill="#fff" stroke-width="1.5" style="stroke:var(--accent)"></circle>` : ""}
          </svg>
          <div class="centre">
            <div class="temp${temp === null ? " dark" : ""}">${temp === null ? "—" : esc(fmt(temp, 1))}</div>
            <div class="unit">${temp === null ? esc(L.unavailable) : esc(unit)}</div>
            ${humRow}
          </div>
        </div>
        ${showTrend ? `<div class="foot">
          <div class="mm"><small>${esc(L.min)}</small>${stats.min === null ? "—" : esc(fmt(stats.min, 1)) + esc(unit)}</div>
          <svg class="trend" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true">${line ? `<path d="${line}"></path>` : ""}</svg>
          <div class="mm r"><small>${esc(L.max)}</small>${stats.max === null ? "—" : esc(fmt(stats.max, 1)) + esc(unit)}</div>
        </div>` : ""}
      </ha-card>`;
  }
}

if (typeof customElements !== "undefined" && !customElements.get("casaray-comfort-card")) {
  customElements.define("casaray-comfort-card", CasarayComfortCard);
  window.customCards = window.customCards || [];
  window.customCards.push({
    type: "casaray-comfort-card",
    name: "CasaRay comfort card",
    description: "Room temperature and humidity with a gauge, today's min and max, and comfort states. Read-only.",
    preview: true,
  });
  console.info(`%c CASARAY-COMFORT-CARD %c ${VERSION} `, "background:#4fd1b5;color:#0d1114", "");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    VERSION, DEFAULT_THRESHOLDS, DEFAULT_LABELS, reading, classify, dayStats, historyPoints,
    gaugeFraction, arcPath, sparkPath, esc, CasarayComfortCard,
  };
}
