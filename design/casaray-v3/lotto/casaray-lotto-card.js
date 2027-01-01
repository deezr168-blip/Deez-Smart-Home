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
  en: { title: 'Lotto results', latest: 'Latest', others: 'Other games', day: 'By day', mine: 'My numbers', next: 'Next draws', tonight: 'Today', tomorrow: 'Tomorrow', wait: 'Awaiting result',
    life: '$20,000 a month for 20 years', d1: 'Division 1', each: 'each', winner: 'winner', winners: 'winners', nowin: 'No division 1 winner', pool: 'Division 1 prize', norec: 'Prize not recorded',
    nowrec: 'Winners not recorded', all: 'See all prizes', past: 'See past draws', draw: 'Draw', div: 'Div', match: 'Match', paid: 'Each winner', wins: 'Winners', total: 'Total paid out', earlier: 'Earlier draws', close: 'Close',
    notable: 'The full prize table for this draw has not been recorded.', supp: 'Supplementary', pball: 'Powerball', checked: 'Last checked', stale: 'Results have not been checked for over a day, so a newer draw may be missing.',
    off: 'Results file not reachable. Nothing is shown rather than old numbers.', loading: 'Loading results', official: 'Always confirm a win with your official ticket seller.', help: 'Gambling Help Online: 1800 858 858, free, 24 hours.',
    choose: 'Tap your numbers', choosepb: 'Then tap your Powerball', clear: 'Clear', left: 'to go', your: 'Your game against recent draws', matched: 'matched', nil: 'No prize', onegame: 'Checks one standard game. Saved on this device only.', listed: 'Numbers in the order published', from: 'Sources', amt: 'amount not recorded' },
  zh: { title: '乐透开奖结果', latest: '最新', others: '其他游戏', day: '按日期', mine: '我的号码', next: '下期开奖', tonight: '今天', tomorrow: '明天', wait: '等待结果',
    life: '每月 $20,000,共20年', d1: '一等奖', each: '每注', winner: '注中奖', winners: '注中奖', nowin: '一等奖无人中', pool: '一等奖奖金', norec: '奖金无记录',
    nowrec: '中奖注数无记录', all: '查看所有奖金', past: '查看往期', draw: '第', div: '奖级', match: '号码', paid: '每注奖金', wins: '中奖注数', total: '总派彩', earlier: '往期开奖', close: '关闭',
    notable: '本期完整奖金表尚无记录。', supp: '附加号', pball: '强力球', checked: '上次更新', stale: '结果已超过一天未更新,可能缺少最新一期。',
    off: '无法读取结果文件。不显示旧号码。', loading: '正在读取', official: '中奖请向官方售票处确认。', help: '戒赌帮助热线:1800 858 858,免费,24小时。',
    choose: '请点选您的号码', choosepb: '再点选强力球', clear: '清除', left: '个未选', your: '与近期开奖对比', matched: '个相同', nil: '没有中奖', onegame: '只核对一注标准投注。仅保存在本设备。', listed: '按公布顺序显示', from: '来源', amt: '奖金无记录' }
};
/* Original artwork: one small scene per game, 400 x 160, with its subject right of centre. */
const dots = (n, seed, h, f = '#fff') => { let v = seed, o = ''; const q = () => (v = v * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) o += `<circle cx="${(q() * 400).toFixed(0)}" cy="${(q() * h).toFixed(0)}" r="${(.4 + q() * .9).toFixed(1)}" fill="${f}" opacity="${(.35 + q() * .6).toFixed(2)}"/>`; return o; };
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, C = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const burst = (x, y, r, c, n = 14) => Array.from({ length: n }, (_, i) => { const a = i * 6.2832 / n, k = Math.cos(a), m = Math.sin(a), f = v => v.toFixed(1); return L(`M${f(x + k * r * .35)} ${f(y + m * r * .35)}L${f(x + k * r)} ${f(y + m * r)}`, c, 1.6) + C(f(x + k * r * 1.14), f(y + m * r * 1.14), 1.5, c); }).join('');
const SCENES = {
  /* full moon over a calm sea */
  powerball: ['#071a3d', '#2f74c9', () => dots(46, 7, 90) + C(290, 62, 62, '#8cc8ff', .16) + C(290, 62, 48, '#a9d8ff', .24) + C(290, 62, 35, '#eef8ff') + C(279, 53, 7, '#cfe6f8') + C(301, 69, 10, '#d6eaf9') + C(298, 47, 4, '#cfe6f8') +
    P('M0 108H400V160H0Z', '#0b2c5c') + P('M0 108Q60 94 120 104T235 108H0Z', '#071d42') + [[112, 42], [119, 58], [127, 38], [135, 66], [144, 46], [153, 74]].map(([y, w]) => L(`M${290 - w / 2} ${y}H${290 + w / 2}`, '#d9efff', 2.6, 'opacity=".75"')).join('') + P('M180 121L205 121L199 128H186Z', '#04122b') + P('M191 119V94L209 117Z', '#eef8ff')],
  /* red desert, low sun */
  ozlotto: ['#5b1d3f', '#ff9a4d', () => C(286, 82, 54, '#ffd37a', .3) + C(286, 82, 36, '#ffe2a0') + P('M150 112Q166 84 192 82Q214 68 246 72Q282 64 310 74Q340 76 352 92Q362 100 372 112V126H150Z', '#a93620') + P('M196 112Q204 90 220 84Q214 98 222 112ZM262 112Q264 90 280 78Q276 98 288 112ZM318 112Q318 94 328 86Q330 100 340 112Z', '#7f2417') +
    P('M0 112Q100 100 210 111T400 108V160H0Z', '#d2572b') + P('M0 130Q120 112 250 130T400 126V160H0Z', '#96301d') + P('M0 148Q140 132 400 150V160H0Z', '#571916') + [[60, 124], [84, 129], [338, 122], [362, 128], [152, 122]].map(([x, y]) => L(`M${x} ${y}l-6 -9M${x} ${y}l-2 -12M${x} ${y}l3 -12M${x} ${y}l7 -8`, '#f2b45f', 1.6)).join('')],
  /* city night with fireworks */
  saturday: ['#1b1146', '#a13f8c', () => dots(30, 11, 70) + burst(286, 46, 32, '#ffd56b', 16) + burst(214, 34, 18, '#7fe3ff', 12) + burst(354, 38, 21, '#ff8fb8', 12) + [[0, 96, 34], [32, 78, 28], [58, 104, 36], [92, 88, 24], [114, 70, 30], [142, 98, 40], [180, 84, 26], [204, 104, 34], [236, 90, 26], [260, 108, 42], [300, 88, 28], [326, 102, 30], [354, 80, 22], [374, 98, 30]].map(([x, y, w], i) => P(`M${x} ${y}H${x + w}V160H${x}Z`, i % 2 ? '#120b31' : '#1d1347') + [0, 1, 2, 3].map(j => [0, 1].map(k => (i + j * 2 + k) % 3 ? P(`M${x + 6 + k * (w / 2 - 2)} ${y + 8 + j * 12}h5v5h-5z`, '#ffcf73', 'opacity=".85"') : '').join('')).join('')).join('') + P('M128 70V50H130V70Z', '#1d1347')],
  /* wind through a gum tree */
  windfall: ['#0c4a4d', '#8fd6b4', () => C(330, 40, 20, '#fff3c4', .9) + P('M0 126Q110 92 230 118T400 106V160H0Z', '#1f7a66') + P('M0 142Q150 118 400 138V160H0Z', '#0f4d48') + L('M262 140Q258 112 268 92Q272 78 264 62M267 94Q282 82 292 66M264 108Q250 94 240 84', '#f3e3cf', 6) + [[262, 50, 26, 15], [296, 58, 25, 14], [236, 76, 23, 13], [276, 72, 22, 11]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#2f8f5f"/><ellipse cx="${x - 5}" cy="${y - 4}" rx="${a * .6}" ry="${b * .5}" fill="#59b679"/>`).join('') +
    L('M20 52H150Q172 52 170 38Q166 26 154 32M50 70H196M10 92H120Q140 92 138 104Q134 112 126 108', '#eafff5', 2.6, 'opacity=".75"') + [[186, 50, 20], [206, 92, -30], [160, 84, 50], [92, 60, 10], [340, 96, 35], [120, 116, -15]].map(([x, y, a]) => P('M-8 0Q0 -6 8 0Q0 6 -8 0Z', '#ffcf5c', `transform="translate(${x} ${y}) rotate(${a})"`)).join('')],
  /* sunrise beach */
  setforlife: ['#2b6fb0', '#ffd0a1', () => C(216, 84, 24, '#fff2c9') + C(216, 84, 38, '#fff2c9', .3) + P('M0 88H400V126H0Z', '#1d9bb0') + L('M150 98H190M206 104H256M70 102H112M300 97H350', '#d8fbff', 2.2, 'opacity=".7"') + P('M0 122Q90 108 190 122T400 114V160H0Z', '#dffaf6') + P('M0 128Q90 114 190 128T400 120V160H0Z', '#f1cf94') + L('M292 144L304 78', '#fff', 3.5) + P('M256 92Q270 58 306 66Q340 74 346 108Q324 92 300 94Q278 84 256 92Z', '#ef5a5a') + P('M280 88Q286 70 306 66Q314 80 312 95Q296 88 280 88Z', '#fff7ea') + P('M312 148L350 134L356 138L330 150Z', '#2d6fa8') + L('M368 146Q376 104 366 66', '#7b4b2a', 6) + [[-34, -4], [-26, -20], [0, -26], [24, -16], [30, 4]].map(([x, y]) => L(`M366 66q${x / 2} ${y - 6} ${x} ${y + 12}`, '#1f7d4f', 6)).join('')],
  /* storm over hills */
  strike: ['#1c1f4a', '#6d6fc4', () => [[226, 36, 30], [262, 28, 36], [304, 34, 32], [336, 42, 22], [200, 46, 20]].map(([x, y, a]) => C(x, y, a, '#39407f')).join('') + P('M186 44H350V62Q270 74 186 60Z', '#39407f') + P('M282 58L254 100H274L260 140L306 88H284L300 58Z', '#ffe066') + L('M212 66L204 88L212 92L204 110M330 64L338 84L330 88L338 104', '#cfd4ff', 2) + P('M0 124Q80 96 180 124T400 116V160H0Z', '#12153a') + P('M0 142Q160 122 400 144V160H0Z', '#0a0c26')],
  /* open road */
  super66: ['#3b2a6d', '#ffae73', () => C(250, 78, 30, '#ffe7ae') + P('M0 96L50 62L92 90L140 54L190 96ZM300 96L344 58L400 96Z', '#5a3d86') + P('M0 94H400V160H0Z', '#3f7a5b') + P('M244 94H256L350 160H130Z', '#2b2b3d') + L('M250 98V103M249 109V117M247 125V137M244 146V160', '#ffe7ae', 3) + [[150, 112, 9], [110, 130, 13], [330, 112, 9], [376, 130, 13]].map(([x, y, a]) => C(x, y - a, a, '#235240') + P(`M${x - 1.5} ${y - a}h3v${a + 2}h-3z`, '#4a3326')).join('')],
  /* three black swans on the river */
  cash3: ['#1a5a7a', '#f6c58c', () => C(90, 60, 22, '#fff0c6', .9) + P('M0 82Q70 64 150 80T300 76T400 80V100H0Z', '#1d6a63') + P('M0 92H400V160H0Z', '#2f8ba3') + L('M30 112H96M120 136H178M330 118H384M20 146H70', '#c9f1f5', 2, 'opacity=".7"') + [[176, 122, .8], [248, 112, .68], [312, 134, 1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M-26 2Q-34 -14 -22 -16Q2 -20 18 -4Q14 12 -6 12Q-22 12 -26 2Z', '#14161f')}${L('M14 -2Q28 -14 20 -28Q16 -40 27 -42', '#14161f', 6)}${P('M26 -46L40 -38L27 -37Z', '#e8433f')}${P('M-24 -8Q-6 -18 8 -6Q-6 2 -24 -8Z', '#343846')}${L('M-34 17H30', '#dff8fa', 2, 'opacity=".7"')}</g>`).join('')],
  /* balloons at dawn */
  superjackpot: ['#38418f', '#ffb8a0', () => P('M0 126Q100 98 210 122T400 112V160H0Z', '#5b4a94') + P('M0 144Q160 122 400 146V160H0Z', '#37306e') + [[286, 56, 1, '#f2545b', '#ffd166'], [196, 78, .55, '#2ec4b6', '#eafffb'], [354, 92, .48, '#ffd166', '#f2545b']].map(([x, y, k, a, b]) => `<g transform="translate(${x} ${y}) scale(${k})">${P('M0 -44C30 -44 40 -18 32 2C26 18 12 26 8 36H-8C-12 26 -26 18 -32 2C-40 -18 -30 -44 0 -44Z', a)}${P('M0 -44C14 -40 18 -14 14 4C10 20 6 28 4 36H-4C-6 28 -10 20 -14 4C-18 -14 -14 -40 0 -44Z', b)}${L('M-7 36L-6 48M7 36L6 48', '#3a2a2a', 1.5)}${P('M-8 48H8V58H-8Z', '#8a5a35')}</g>`).join('') + P('M30 44Q40 30 56 38Q70 28 82 40Q98 40 96 50H30Z', '#ffe9df', 'opacity=".7"')],
  /* lighthouse */
  megajackpot: ['#0b1f3f', '#4b7ea8', () => dots(36, 23, 80) + P('M298 50L0 14V82Z', '#ffe9a6', 'opacity=".4"') + P('M298 50L400 30V70Z', '#ffe9a6', 'opacity=".4"') + P('M0 120H400V160H0Z', '#123a5e') + P('M214 160Q226 126 268 122Q310 112 344 126Q382 134 400 160Z', '#0a1a2e') + P('M286 62H310L317 124H279Z', '#f5f2ea') + P('M284 78H312L314 94H282ZM281 108H315L317 124H279Z', '#e0503f') + P('M288 42H308V60H288Z', '#ffe9a6') + P('M284 42L298 30L312 42ZM283 60H313V65H283Z', '#e0503f') + L('M20 134H84M110 146H176M40 152H74', '#a9d3ef', 2, 'opacity=".6"')]
};
const art = (g, hero) => { const [a, b, f] = SCENES[g]; return `<svg class="art" viewBox="0 0 400 160" preserveAspectRatio="${hero ? 'xMaxYMid' : 'xMidYMid'} slice" aria-hidden="true"><defs><linearGradient id="sky-${g}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".72" stop-color="${b}"/></linearGradient></defs><path d="M0 0H400V160H0Z" fill="url(#sky-${g})"/>${f()}</svg>`; };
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
.cap{font-size:16px;color:var(--dim);font-weight:600;margin:22px 0 10px}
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
.next b{font-size:20px;text-align:right;line-height:1.2}.next .long{font-size:15px}.next h3{font-size:16px;white-space:nowrap}.next .long{text-wrap:balance}button{transition:transform .12s,filter .12s}button:active{transform:scale(.97);filter:brightness(1.15)}td{white-space:nowrap}@media(prefers-reduced-motion:reduce){button{transition:none}button:active{transform:none}}
.grid{display:grid;gap:14px}.card{display:flex;flex-direction:column;gap:12px}.head{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.head .dim{text-align:right}
.res b:not(.won){font-size:20px;display:block;line-height:1.2}.more{margin:auto 0 -10px;align-self:flex-start;color:var(--blue);font-weight:600;padding:0}
.hero .more{color:#06182c;background:var(--blue);padding:0 20px;border-radius:12px;margin:0}
.strip{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;margin-top:14px;scrollbar-width:none}.strip button{flex:none;background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:8px 16px;text-align:center}
.pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:7px;margin:10px 0 18px}.pick button{height:44px;border-radius:12px;background:var(--lift);font-weight:650}
.row{display:grid;gap:8px;padding:14px 0;border-top:1px solid var(--line)}.warn{border-color:#f0b95a;margin-top:14px}
.art{display:block;width:100%}.card,.mini{overflow:hidden}.card .art,.mini .art{aspect-ratio:2.55;height:auto;width:calc(100% + 36px);margin:-18px -18px 2px;max-width:none}
.hero{position:relative;overflow:hidden;padding-top:0!important}.hero .art{height:auto;flex:1 1 200px;min-height:190px;width:calc(100% + 52px);margin:0 -26px;max-width:none}
.hero .head{position:absolute;top:18px;left:26px;flex-direction:column;justify-content:flex-start;gap:6px;align-items:flex-start}.hero .head .dim{text-align:left}.hero .head>*{background:#06101fb8;border-radius:12px;padding:7px 14px}.hero .dim{color:#dbe6f3}
.pay{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:space-between}
.next .who{display:flex;gap:12px;align-items:center}.next .art{width:48px;height:48px;border-radius:12px;flex:none}
.banner .art{height:120px;border-radius:16px;margin:14px 0}dialog .art{height:130px;width:calc(100% + 40px);margin:-20px -20px 16px;max-width:none}
.foot{margin-top:20px;display:grid;gap:4px}
dialog{width:min(640px,calc(100vw - 24px));max-height:88vh;overflow:auto;border:1px solid var(--line);border-radius:22px;background:#0f1a2a;color:var(--ink);padding:20px}dialog::backdrop{background:#030810cc}
table{width:100%;border-collapse:collapse;margin-top:14px;font-variant-numeric:tabular-nums;font-size:15px}td,th{padding:9px 4px;border-top:1px solid var(--line);text-align:right}th{color:var(--dim);font-size:13px;border:0}td:nth-child(2),th:nth-child(2),td:first-child,th:first-child{text-align:left}
.x1{background:var(--lift);border-radius:12px;padding:0 18px}
.mini{width:100%;text-align:left;display:grid;gap:10px}
@container(min-width:620px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mine{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}}
@container(min-width:860px){.main.two{grid-template-columns:minmax(0,1.75fr) minmax(0,1fr)}.hero{padding:26px}}
@container(min-width:1120px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}.won{font-size:54px}}
@container(max-width:480px){.seg{width:100%}.seg button{flex:1;padding:0 6px}.b{font-size:14px}.balls{gap:4px}.glass{padding:16px}.card .art,.mini .art{width:calc(100% + 32px);margin:-16px -16px 2px}.hero .art{width:calc(100% + 36px);margin:0 -18px;min-height:0;flex:none;aspect-ratio:2.2}.hero .head{top:12px;left:12px}table{font-size:14px}}`;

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
    if (x.winners > 0 && x.each) return w(cash(x.each), this.l === 'zh' ? `${t('d1')} · ${esc(x.winners)} ${t('winners')} · ${t('each')}` : x.winners > 1 ? `Each of ${esc(x.winners)} division 1 winners` : 'One division 1 winner');
    if (x.winners === 0) return w(t('nowin'), x.game === 'setforlife' ? t('life') : x.pool ? `${t('pool')}: ${short(x.pool)}` : '');
    if (x.pool) return w(short(x.pool), `${t('pool')} · ${t('nowrec')}`);
    return w(t('norec'), '');
  }
  tile(x, hero) {
    const g = GAMES[x.game], i = this.d.draws.indexOf(x);
    return `<article class="glass ${hero ? 'hero' : 'card'}">${art(x.game, hero)}<div class="head"><span><h3>${this.name(x.game)}</h3>${g.order ? `<span class="dim">${g.days[this.l === 'zh' ? 1 : 0]}</span>` : ''}</span><span class="dim">${this.date(x.date)}<br>${this.no(x)}</span></div>${hero ? this.balls(x) + `<div class="pay">${this.prize(x, 1)}` : this.balls(x) + this.prize(x)}
    ${x.table || this.d.draws.some(y => y.game === x.game && y !== x) ? `<button class="more" data-open="${i}" data-k="o${i}">${this.t(x.table ? 'all' : 'past')}</button>` : ''}${hero ? '</div>' : ''}</article>`;
  }
  next() {
    const n = today(), tm = new Date(n + 'T00:00:00Z'); tm.setUTCDate(tm.getUTCDate() + 1); const tom = tm.toISOString().slice(0, 10);
    return `<section class="glass next"><p class="cap" style="margin:0 0 4px">${this.t('next')}</p>${(this.d.next || []).filter(x => GAMES[x.game]).map(x => `<div><span class="who">${art(x.game, 1)}<span><h3>${this.name(x.game)}</h3><span class="dim">${x.date < n ? this.t('wait') : x.date === n ? this.t('tonight') : x.date === tom ? this.t('tomorrow') : this.date(x.date)}</span></span></span><b class="${x.prize ? '' : 'long'}">${x.prize ? short(x.prize) : x.game === 'setforlife' ? this.t('life') : this.t('norec')}</b></div>`).join('')}</section>`;
  }
  latest() {
    const L = ORDER.map(g => this.d.draws.find(x => x.game === g)).filter(Boolean), h = L.slice(0, 5).sort((a, b) => b.date.localeCompare(a.date))[0] || L[0];
    return `<div class="main two">${this.tile(h, 1)}${this.next()}</div><p class="cap">${this.t('others')}</p><div class="grid">${L.filter(x => x !== h).map(x => this.tile(x)).join('')}</div>`;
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
    <div class="banner">${art(g)}</div><div class="mine"><section class="glass"><div class="head"><h3>${this.t('choose')}</h3><span class="dim">${left ? left + ' ' + this.t('left') : ''}</span></div>${grid(G.max, n => P.m.includes(n), 'n')}${G.pb ? `<h3>${this.t('choosepb')}</h3>${grid(G.pb, n => P.p === n, 'p')}` : ''}<button class="x1" data-clear data-k="clear">${this.t('clear')}</button></section>
    <section class="glass"><h3>${this.t('your')}</h3><p class="dim" style="margin:6px 0 12px">${this.t('onegame')}</p>${rows || `<p>${this.t('choose')} (${G.pick}${G.pb ? ' + 1' : ''}).</p>`}</section></div>`;
  }
  compact() { const x = this.d.draws[0]; return `<button class="glass mini" data-go data-k="go">${art(x.game)}<span class="head"><h3>${this.name(x.game)}</h3><span class="dim">${this.date(x.date)}</span></span>${this.balls(x)}${this.prize(x)}</button>`; }
  draw() {
    const v = this.shadowRoot.getElementById('v'), k = this.shadowRoot.activeElement?.dataset?.k, sl = v.querySelector('.strip')?.scrollLeft; if (!this.c) return;
    if (!this.d || !this.d.draws.length) { v.innerHTML = `<div class="glass" role="status">${this.t(this.bad || this.d ? 'off' : 'loading')}</div>`; return; }
    if (this.c.compact) v.innerHTML = this.compact();
    else {
      const c = new Date(this.d.checked), old = !(Date.now() - c < 30 * 36e5);
      v.innerHTML = `<div class="top"><h2>${this.t('title')}</h2><div class="seg">${['latest', 'day', 'mine'].map(x => `<button data-tab="${x}" data-k="t${x}" aria-pressed="${x === this.tab}">${this.t(x)}</button>`).join('')}</div></div>
      ${old ? `<p class="glass warn">${this.t('stale')}</p>` : ''}${this.tab === 'latest' ? this.latest() : this.tab === 'day' ? this.days() : this.mine()}
      <div class="foot dim"><p>${this.t('checked')}: ${isNaN(c) ? '?' : esc(c.toLocaleString(this.l === 'zh' ? 'zh-CN' : 'en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'medium', timeStyle: 'short' }))}. ${this.t('from')}: ${(this.d.sources || []).map(esc).join(this.l === 'zh' ? '、' : ', ')}.</p><p>${this.t('official')}</p><p>${this.t('help')}</p></div>`;
    }
    const s = v.querySelector('.strip'); if (s && sl) s.scrollLeft = sl;
    if (k) v.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true });
  }
  open(x) {
    const t = k => this.t(k), D = this.shadowRoot.querySelector('dialog'), past = this.d.draws.filter(y => y.game === x.game && y !== x);
    const sum = (x.table || []).reduce((a, r) => a + r.each * r.winners, 0);
    D.innerHTML = `${art(x.game)}<div class="head"><h3>${this.name(x.game)}</h3><button class="x1" data-close autofocus>${t('close')}</button></div><p class="dim" style="margin-bottom:14px">${this.date(x.date)} · ${this.no(x)}${GAMES[x.game].ticket ? ' · ' + t('listed') : ''}</p>${this.balls(x)}
    ${x.table ? `<table><tr><th>${t('div')}</th><th>${t('match')}</th><th>${t('paid')}</th><th>${t('wins')}</th></tr>${x.table.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(this.l === 'zh' ? r.match.replace('Powerball', '强力球').replace('both supps', '两个附加号').replace('supp', '附加号').replace('or', '或') : r.match)}</td><td>${r.winners ? cash(r.each) : '–'}</td><td>${Number(r.winners).toLocaleString('en-AU')}</td></tr>`).join('')}</table><p style="margin-top:12px"><b>${t('total')}: ${cash(Math.round(sum))}</b></p>` : `<div style="margin-top:14px">${this.prize(x)}</div><p class="dim" style="margin-top:8px">${t('notable')}</p>`}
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
