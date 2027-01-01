/* CasaRay lotto card. Read only: it shows published draws and calls no Home Assistant service.
   Config: source (results.json address), language_entity, compact, navigation_path. */
{
const GAMES = {
  powerball:   { en: 'Powerball', zh: '强力球', days: ['Thursday', '星期四'], pick: 7, max: 35, pb: 20 },
  ozlotto:     { en: 'Oz Lotto', zh: '澳洲乐透', days: ['Tuesday', '星期二'], pick: 7, max: 47 },
  saturday:    { en: 'Saturday Lotto', zh: '星期六乐透', days: ['Saturday', '星期六'], pick: 6, max: 45 },
  windfall:    { en: 'Weekday Windfall', zh: '平日乐透', days: ['Monday, Wednesday, Friday', '星期一、三、五'], pick: 6, max: 45 },
  setforlife:  { en: 'Set for Life', zh: '终身奖', days: ['Every day', '每天'], pick: 7, max: 44 },
  strike:      { en: 'Lotto Strike', zh: '首四球', days: ['First four balls, in order', '首四个球,按顺序'], order: 1 },
  super66:     { en: 'Super 66', zh: '超级66', days: ['Saturday, digits in order', '星期六,按顺序'], order: 1 },
  cash3:       { en: 'Cash 3', zh: '三位数', days: ['WA only, every day', '仅西澳,每天'], order: 1 },
  superjackpot:{ en: 'Super Jackpot', zh: '超级奖券', days: ['Ticket raffle', '奖券抽奖'], order: 1, ticket: 1 },
  megajackpot: { en: 'Mega Jackpot', zh: '巨额奖券', days: ['Ticket raffle', '奖券抽奖'], order: 1, ticket: 1 }
};
const ORDER = Object.keys(GAMES);
const T = {
  en: { title: 'Lotto results', latest: 'Latest', day: 'By day', mine: 'My numbers', next: 'Next draws', tonight: 'Today', tomorrow: 'Tomorrow', wait: 'Awaiting result',
    life: '$20,000 a month for 20 years', d1: 'Division 1', each: 'each', winner: 'winner', winners: 'winners', nowin: 'No division 1 winner', pool: 'Division 1 prize', norec: 'Prize not recorded',
    nowrec: 'Winners not recorded', all: 'See all prizes', past: 'See past draws', draw: 'Draw', div: 'Div', match: 'Match', paid: 'Each winner', wins: 'Winners', total: 'Total paid out', earlier: 'Earlier draws', close: 'Close',
    notable: 'The full prize table for this draw has not been recorded.', supp: 'Supplementary', pball: 'Powerball', checked: 'Last checked', stale: 'Results have not been checked for over a day, so a newer draw may be missing.',
    off: 'Results file not reachable. Nothing is shown rather than old numbers.', loading: 'Loading results', official: 'Always confirm a win with your official ticket seller.', help: 'Gambling Help Online: 1800 858 858, free, 24 hours.',
    choose: 'Tap your numbers', choosepb: 'Then tap your Powerball', clear: 'Clear', left: 'to go', your: 'Your game against recent draws', matched: 'matched', nil: 'No prize', onegame: 'Checks one standard game. Saved on this device only.', listed: 'Numbers in the order published', from: 'Sources', amt: 'amount not recorded' },
  zh: { title: '乐透开奖结果', latest: '最新', day: '按日期', mine: '我的号码', next: '下期开奖', tonight: '今天', tomorrow: '明天', wait: '等待结果',
    life: '每月 $20,000,共20年', d1: '一等奖', each: '每注', winner: '注中奖', winners: '注中奖', nowin: '一等奖无人中', pool: '一等奖奖金', norec: '奖金无记录',
    nowrec: '中奖注数无记录', all: '查看所有奖金', past: '查看往期', draw: '第', div: '奖级', match: '号码', paid: '每注奖金', wins: '中奖注数', total: '总派彩', earlier: '往期开奖', close: '关闭',
    notable: '本期完整奖金表尚无记录。', supp: '附加号', pball: '强力球', checked: '上次更新', stale: '结果已超过一天未更新,可能缺少最新一期。',
    off: '无法读取结果文件。不显示旧号码。', loading: '正在读取', official: '中奖请向官方售票处确认。', help: '戒赌帮助热线:1800 858 858,免费,24小时。',
    choose: '请点选您的号码', choosepb: '再点选强力球', clear: '清除', left: '个未选', your: '与近期开奖对比', matched: '个相同', nil: '没有中奖', onegame: '只核对一注标准投注。仅保存在本设备。', listed: '按公布顺序显示', from: '来源', amt: '奖金无记录' }
};
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cash = n => '$' + Number(n).toLocaleString('en-AU', Number(n) % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const short = n => n >= 1e6 ? '$' + +(n / 1e6).toFixed(2) + 'M' : cash(n);
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Melbourne' }).format(new Date());

/* Division won by one standard game, as an index into the prize table, or -1. */
const division = (g, m, s) => {
  const R = {
    powerball: [m === 7 && s, m === 7, m === 6 && s, m === 6, m === 5 && s, m === 4 && s, m === 5, m === 3 && s, m === 2 && s],
    ozlotto: [m === 7, m === 6 && s, m === 6, m === 5 && s, m === 5, m === 4, m === 3 && s],
    saturday: [m === 6, m === 5 && s, m === 5, m === 4, m === 3 && s, m === 3],
    windfall: [m === 6, m === 5 && s, m === 5, m === 4, m === 3 && s, (m === 1 || m === 2) && s === 2],
    setforlife: [m === 7, m === 6 && s, m === 6, m === 5 && s, m === 5, m === 4 && s, m === 4, m === 3 && s]
  }[g];
  return R ? R.findIndex(Boolean) : -1;
};

const CSS = `
:host{display:block;container-type:inline-size;--ink:#eef3fa;--dim:#a9b7c9;--line:#ffffff1f;--glass:#101c2dd9;--lift:#1a2a40;--blue:#5aa9ff;--ball:#eef3fa;
 font-family:var(--primary-font-family,Inter,system-ui,"Noto Sans SC",sans-serif);color:var(--ink);font-size:16px;line-height:1.45}
*{box-sizing:border-box;min-width:0}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;min-height:44px}
button:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
h2,h3,p{margin:0}h2{font-size:28px;line-height:1.1;font-weight:700}h3{font-size:20px;line-height:1.2;font-weight:650}
.cap{font-size:14px;letter-spacing:.05em;text-transform:uppercase;color:var(--dim);font-weight:600;margin:22px 0 10px}
.dim{color:var(--dim);font-size:14px}.top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.seg{display:flex;background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:4px}.seg button{padding:0 18px;border-radius:10px;white-space:nowrap}
[aria-pressed=true]{background:var(--blue)!important;color:#06182c!important;font-weight:650}
.glass{background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:18px}
.main{display:grid;gap:14px;margin-top:16px}.hero{display:flex;flex-direction:column;gap:16px;background:linear-gradient(135deg,#173a66,#101c2d 75%)}
.hero h3{font-size:26px}.won{font-size:clamp(28px,7cqi,48px);line-height:1.05;display:block;margin-bottom:6px;font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.balls{display:flex;gap:6px;align-items:center;font-variant-numeric:tabular-nums}
.b{flex:0 1 38px;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:15px;background:var(--ball);color:#0b1727}
.b.x{background:none;border:2px solid var(--blue);color:var(--ink)}.b.p{background:var(--blue);color:#06182c}.b.off{background:#ffffff1a;color:var(--dim);border-color:#ffffff33}
.hero .b{flex-basis:72px;font-size:clamp(16px,3cqi,28px)}.hero{justify-content:space-between}.hero .balls{gap:clamp(5px,1cqi,10px)}.head .dim{flex:none}.tk{flex-wrap:wrap}
.t{padding:5px 12px;border-radius:9px;background:var(--ball);color:#0b1727;font-weight:700}
.next{display:grid;gap:0}.next div{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.next div:first-of-type{border:0}
.next b{font-size:20px;text-align:right;line-height:1.2}.next .long{font-size:15px}.next h3{font-size:16px}
.grid{display:grid;gap:14px}.card{display:flex;flex-direction:column;gap:12px}.head{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.head .dim{text-align:right}
.res b:not(.won){font-size:20px;display:block;line-height:1.2}.more{margin-top:auto;align-self:flex-start;color:var(--blue);font-weight:600;padding:0}
.hero .more{color:#06182c;background:var(--blue);padding:0 20px;border-radius:12px;margin:0}
.strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;margin-top:14px;scrollbar-width:none}.strip button{flex:none;background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:8px 16px;text-align:center}
.pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:7px;margin:10px 0 18px}.pick button{height:44px;border-radius:12px;background:var(--lift);font-weight:650}
.row{display:grid;gap:8px;padding:14px 0;border-top:1px solid var(--line)}.warn{border-color:#f0b95a;margin-top:14px}
.foot{margin-top:20px;display:grid;gap:4px}
dialog{width:min(640px,calc(100vw - 24px));max-height:88vh;overflow:auto;border:1px solid var(--line);border-radius:22px;background:#0f1a2a;color:var(--ink);padding:20px}dialog::backdrop{background:#030810cc}
table{width:100%;border-collapse:collapse;margin-top:14px;font-variant-numeric:tabular-nums;font-size:15px}td,th{padding:9px 4px;border-top:1px solid var(--line);text-align:right}th{color:var(--dim);font-size:13px;border:0}td:nth-child(2),th:nth-child(2),td:first-child,th:first-child{text-align:left}
.x1{background:var(--lift);border-radius:12px;padding:0 18px}
.mini{width:100%;text-align:left;display:grid;gap:10px}
@container(min-width:620px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mine{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}}
@container(min-width:860px){.main.two{grid-template-columns:minmax(0,1.75fr) minmax(0,1fr)}.hero{padding:26px}}
@container(min-width:1120px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.won{font-size:54px}}
@container(max-width:480px){.seg{width:100%}.seg button{flex:1;padding:0 6px}.b{font-size:14px}.balls{gap:4px}.glass{padding:16px}}`;

class CasaRayLottoCard extends HTMLElement {
  constructor() {
    super(); this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><div id="v"></div><dialog></dialog>`;
    this.tab = 'latest'; this.game = 'powerball'; this.picks = {};
    try { const p = JSON.parse(localStorage.getItem('casaray-lotto-picks') || '{}'); if (p && typeof p === 'object') this.picks = p; } catch (e) {}
    this.shadowRoot.addEventListener('click', e => this.tap(e));
  }
  setConfig(c) {
    if (!c || !c.source) throw new Error('casaray-lotto-card needs "source", the address of results.json');
    this.c = { language_entity: 'input_boolean.chinese_dashboard', ...c }; if (this.isConnected) this.load();
  }
  set hass(h) { const l = h?.states?.[this.c?.language_entity]?.state === 'on' ? 'zh' : 'en'; if (l !== this.l) { this.l = l; this.draw(); } }
  connectedCallback() { if (this.c) this.load(); clearInterval(this.timer); this.timer = setInterval(() => this.load(), 18e5); }
  disconnectedCallback() { clearInterval(this.timer); }
  getCardSize() { return this.c?.compact ? 3 : 14; }
  getGridOptions() { return this.c?.compact ? { columns: 12, min_columns: 6 } : { columns: 'full' }; }
  async load() {
    try {
      const r = await fetch(this.c.source, { cache: 'no-store' }); if (!r.ok) throw 0;
      const d = await r.json(); if (!Array.isArray(d.draws)) throw 0;
      d.draws = d.draws.filter(x => GAMES[x.game] && Array.isArray(x.main)).sort((a, b) => b.date.localeCompare(a.date) || ORDER.indexOf(a.game) - ORDER.indexOf(b.game) || b.draw - a.draw);
      this.d = d; this.bad = false;
    } catch (e) { this.bad = true; this.d = null; }
    this.draw();
  }
  t(k) { return T[this.l || 'en'][k]; }
  name(g) { return this.l === 'zh' ? `${GAMES[g].zh} ${GAMES[g].en}` : GAMES[g].en; }
  date(s, o) { return new Intl.DateTimeFormat(this.l === 'zh' ? 'zh-CN' : 'en-AU', { timeZone: 'UTC', ...(o || { weekday: 'short', day: 'numeric', month: 'short' }) }).format(new Date(s + 'T00:00:00Z')); }
  no(x) { return this.l === 'zh' ? `第 ${esc(x.draw)} 期` : `Draw ${esc(x.draw)}`; }
  balls(x, hit) {
    const g = GAMES[x.game], m = g.order ? x.main : [...x.main].sort((a, b) => a - b), s = [...x.extra].sort((a, b) => a - b), pb = x.game === 'powerball';
    if (g.ticket) return `<div class="balls tk">${m.map(n => `<span class="t">${esc(n)}</span>`).join('')}</div>`;
    const off = (n, k) => hit && !hit[k].includes(n) ? ' off' : '';
    return `<div class="balls">${m.map(n => `<span class="b${off(n, 0)}">${esc(n)}</span>`).join('')}${s.map(n => `<span class="b ${pb ? 'p' : 'x'}${off(n, 1)}" aria-label="${this.t(pb ? 'pball' : 'supp')} ${esc(n)}">${esc(n)}</span>`).join('')}</div>`;
  }
  prize(x, big) {
    const t = k => this.t(k), w = (a, b) => `<div class="res"><b class="${big ? 'won' : ''}">${a}</b><span class="dim">${b}</span></div>`;
    if (x.winners > 0 && x.each) return w(cash(x.each), `${t('d1')} · ${esc(x.winners)} ${t(x.winners > 1 ? 'winners' : 'winner')}${x.winners > 1 ? ' · ' + t('each') : ''}`);
    if (x.winners === 0) return w(t('nowin'), x.game === 'setforlife' ? t('life') : x.pool ? `${t('pool')}: ${short(x.pool)}` : '');
    if (x.pool) return w(short(x.pool), `${t('pool')} · ${t('nowrec')}`);
    return w(t('norec'), '');
  }
  tile(x, hero) {
    const g = GAMES[x.game], i = this.d.draws.indexOf(x);
    return `<article class="glass ${hero ? 'hero' : 'card'}"><div class="head"><span><h3>${this.name(x.game)}</h3>${g.order ? `<span class="dim">${g.days[this.l === 'zh' ? 1 : 0]}</span>` : ''}</span><span class="dim">${this.date(x.date)}<br>${this.no(x)}</span></div>${hero ? this.prize(x, 1) + this.balls(x) : this.balls(x) + this.prize(x)}
    ${x.table || this.d.draws.some(y => y.game === x.game && y !== x) ? `<button class="more" data-open="${i}" data-k="o${i}">${this.t(x.table ? 'all' : 'past')}</button>` : ''}</article>`;
  }
  next() {
    const n = today(), tm = new Date(n + 'T00:00:00Z'); tm.setUTCDate(tm.getUTCDate() + 1); const tom = tm.toISOString().slice(0, 10);
    return `<section class="glass next"><p class="cap" style="margin:0 0 4px">${this.t('next')}</p>${(this.d.next || []).filter(x => GAMES[x.game]).map(x => `<div><span><h3>${this.name(x.game)}</h3><span class="dim">${x.date < n ? this.t('wait') : x.date === n ? this.t('tonight') : x.date === tom ? this.t('tomorrow') : this.date(x.date)}</span></span><b class="${x.prize ? '' : 'long'}">${x.prize ? short(x.prize) : x.game === 'setforlife' ? this.t('life') : this.t('norec')}</b></div>`).join('')}</section>`;
  }
  latest() {
    const L = ORDER.map(g => this.d.draws.find(x => x.game === g)).filter(Boolean), h = L.slice(0, 5).sort((a, b) => b.date.localeCompare(a.date))[0] || L[0];
    return `<div class="main two">${this.tile(h, 1)}${this.next()}</div><p class="cap">${this.t('latest')}</p><div class="grid">${L.filter(x => x !== h).map(x => this.tile(x)).join('')}</div>`;
  }
  days() {
    const D = [...new Set(this.d.draws.map(x => x.date))].slice(0, 14); if (!D.includes(this.on)) this.on = D[0];
    const L = this.d.draws.filter(x => x.date === this.on);
    return `<div class="strip">${D.map(x => `<button data-day="${esc(x)}" data-k="d${esc(x)}" aria-pressed="${x === this.on}">${this.date(x, { weekday: 'short' })}<br><b>${this.date(x, { day: 'numeric', month: 'short' })}</b></button>`).join('')}</div>
    <p class="cap">${this.date(this.on, { weekday: 'long', day: 'numeric', month: 'long' })}</p><div class="grid">${L.map(x => this.tile(x)).join('')}</div>`;
  }
  mine() {
    const g = this.game, G = GAMES[g], P = this.picks[g] || { m: [], p: 0 }, btn = (n, on, a) => `<button data-${a}="${n}" data-k="${a}${n}" aria-pressed="${on}">${n}</button>`, left = G.pick - P.m.length, done = !left && (!G.pb || P.p);
    const rows = done ? this.d.draws.filter(x => x.game === g).map(x => {
      const m = x.main.filter(n => P.m.includes(n)), s = x.extra.filter(n => G.pb ? n === P.p : P.m.includes(n)), k = division(g, m.length, s.length), r = x.table?.[k];
      const out = k < 0 ? this.t('nil') : `${this.l === 'zh' ? k + 1 + ' 等奖' : 'Division ' + (k + 1)} · ${r?.each ? cash(r.each) : g === 'setforlife' && k === 0 ? this.t('life') : this.t('amt')}`;
      return `<div class="row"><div class="head"><b>${out}</b><span class="dim">${this.date(x.date)}</span></div>${this.balls(x, [m, s])}</div>`;
    }).join('') : '';
    const grid = (n, f, a) => `<div class="pick">${Array.from({ length: n }, (_, i) => btn(i + 1, f(i + 1), a)).join('')}</div>`;
    return `<div class="strip">${ORDER.filter(x => GAMES[x].pick).map(x => `<button data-game="${x}" data-k="g${x}" aria-pressed="${x === g}">${this.name(x)}</button>`).join('')}</div>
    <div class="mine"><section class="glass"><div class="head"><h3>${this.t('choose')}</h3><span class="dim">${left ? left + ' ' + this.t('left') : ''}</span></div>${grid(G.max, n => P.m.includes(n), 'n')}${G.pb ? `<h3>${this.t('choosepb')}</h3>${grid(G.pb, n => P.p === n, 'p')}` : ''}<button class="x1" data-clear data-k="clear">${this.t('clear')}</button></section>
    <section class="glass"><h3>${this.t('your')}</h3><p class="dim" style="margin:6px 0 12px">${this.t('onegame')}</p>${rows || `<p>${this.t('choose')} (${G.pick}${G.pb ? ' + 1' : ''}).</p>`}</section></div>`;
  }
  compact() { const x = this.d.draws[0]; return `<button class="glass mini" data-go data-k="go"><span class="head"><h3>${this.name(x.game)}</h3><span class="dim">${this.date(x.date)}</span></span>${this.balls(x)}${this.prize(x)}</button>`; }
  draw() {
    const v = this.shadowRoot.getElementById('v'), k = this.shadowRoot.activeElement?.dataset?.k, sl = v.querySelector('.strip')?.scrollLeft; if (!this.c) return;
    if (!this.d || !this.d.draws.length) { v.innerHTML = `<div class="glass" role="status">${this.t(this.bad || this.d ? 'off' : 'loading')}</div>`; return; }
    if (this.c.compact) v.innerHTML = this.compact();
    else {
      const c = new Date(this.d.checked), old = !(Date.now() - c < 30 * 36e5);
      v.innerHTML = `<div class="top"><h2>${this.t('title')}</h2><div class="seg">${['latest', 'day', 'mine'].map(x => `<button data-tab="${x}" data-k="t${x}" aria-pressed="${x === this.tab}">${this.t(x)}</button>`).join('')}</div></div>
      ${old ? `<p class="glass warn">${this.t('stale')}</p>` : ''}${this.tab === 'latest' ? this.latest() : this.tab === 'day' ? this.days() : this.mine()}
      <div class="foot dim"><p>${this.t('checked')}: ${isNaN(c) ? '?' : esc(c.toLocaleString(this.l === 'zh' ? 'zh-CN' : 'en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'medium', timeStyle: 'short' }))}. ${this.t('from')}: ${(this.d.sources || []).map(esc).join(', ')}.</p><p>${this.t('official')}</p><p>${this.t('help')}</p></div>`;
    }
    const s = v.querySelector('.strip'); if (s && sl) s.scrollLeft = sl;
    if (k) v.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
  }
  open(x) {
    const t = k => this.t(k), D = this.shadowRoot.querySelector('dialog'), past = this.d.draws.filter(y => y.game === x.game && y !== x);
    const sum = (x.table || []).reduce((a, r) => a + r.each * r.winners, 0);
    D.innerHTML = `<div class="head"><h3>${this.name(x.game)}</h3><button class="x1" data-close autofocus>${t('close')}</button></div><p class="dim" style="margin-bottom:14px">${this.date(x.date)} · ${this.no(x)}${GAMES[x.game].ticket ? ' · ' + t('listed') : ''}</p>${this.balls(x)}
    ${x.table ? `<table><tr><th>${t('div')}</th><th>${t('match')}</th><th>${t('paid')}</th><th>${t('wins')}</th></tr>${x.table.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.match)}</td><td>${r.winners ? cash(r.each) : '–'}</td><td>${Number(r.winners).toLocaleString('en-AU')}</td></tr>`).join('')}</table><p style="margin-top:12px"><b>${t('total')}: ${cash(Math.round(sum))}</b></p>` : `<div style="margin-top:14px">${this.prize(x)}</div><p class="dim" style="margin-top:8px">${t('notable')}</p>`}
    ${past.length ? `<p class="cap">${t('earlier')}</p>${past.map(y => `<div class="row"><span class="dim">${this.date(y.date)} · ${this.no(y)}</span>${this.balls(y)}${this.prize(y)}</div>`).join('')}` : ''}`;
    D.showModal(); D.scrollTop = 0;
  }
  tap(e) {
    if (e.target.localName === 'dialog') return e.target.close();
    const b = e.target.closest?.('button'); if (!b) return; const q = b.dataset;
    if ('close' in q) return this.shadowRoot.querySelector('dialog').close();
    if (q.open) return this.open(this.d.draws[q.open]);
    if ('go' in q) { if (this.c.navigation_path) { history.pushState(null, '', this.c.navigation_path); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); } return; }
    if (q.tab) this.tab = q.tab; if (q.day) this.on = q.day; if (q.game) this.game = q.game;
    const P = this.picks[this.game] ||= { m: [], p: 0 };
    if (q.n) { const n = +q.n; if (P.m.includes(n)) P.m = P.m.filter(x => x !== n); else if (P.m.length < GAMES[this.game].pick) P.m.push(n); }
    if (q.p) P.p = P.p === +q.p ? 0 : +q.p;
    if ('clear' in q) this.picks[this.game] = { m: [], p: 0 };
    try { localStorage.setItem('casaray-lotto-picks', JSON.stringify(this.picks)); } catch (x) {}
    this.draw();
  }
}
if (!customElements.get('casaray-lotto-card')) customElements.define('casaray-lotto-card', CasaRayLottoCard);
(window.customCards ||= []).push({ type: 'casaray-lotto-card', name: 'CasaRay Lotto', description: 'Australian draws, winning numbers and prizes' });
}
