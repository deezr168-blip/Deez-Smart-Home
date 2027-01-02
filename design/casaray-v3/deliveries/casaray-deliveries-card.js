/* CasaRay deliveries card, for Home Assistant's own 17TRACK integration.
   Actions used: seventeentrack get_packages, add_package and archive_package. Nothing else is called.
   Config: recipients (short labels), language_entity, front_door_path, config_entry_id (optional).
   Home page tile: compact: true and navigation_path.
   Tracking numbers are never shown in full, logged, or saved in the browser. */

const SEP = ' · ';

/* Names checked against 17TRACK's public carrier list on 03/01/2027. Listed does not mean tested. Colours are for the badge only. */
export const COURIERS = {
  auspost: { name: 'Australia Post', bg: '#dc1928', fg: '#fff' },
  startrack: { name: 'StarTrack', bg: '#0a3a82', fg: '#fff' },
  aramex: { name: 'Aramex AU', bg: '#d8232a', fg: '#fff' },
  couriersplease: { name: 'CouriersPlease', bg: '#f5a800', fg: '#1a1200' },
  sendle: { name: 'Sendle', bg: '#ff7a3d', fg: '#211005' },
  toll: { name: 'Toll', bg: '#00795c', fg: '#fff' },
  tge: { name: 'Team Global Express', bg: '#3b2a8c', fg: '#fff' },
  directfreight: { name: 'Direct Freight Express', bg: '#1f5fa8', fg: '#fff' },
  border: { name: 'Border Express', bg: '#b3261e', fg: '#fff' },
  hunter: { name: 'Hunter Express', bg: '#f0c419', fg: '#1a1500' },
  allied: { name: 'Allied Express', bg: '#14508c', fg: '#fff' },
  dhl: { name: 'DHL Express', bg: '#ffcc00', fg: '#a80009' },
  fedex: { name: 'FedEx', bg: '#4d148c', fg: '#fff' },
  ups: { name: 'UPS', bg: '#4a2c17', fg: '#ffc83d' },
  tnt: { name: 'TNT (AU)', bg: '#ff6200', fg: '#1f0c00' },
  amazon: { name: 'Amazon Shipping', bg: '#232f3e', fg: '#ffb13d' },
  sf: { name: 'SF Express', bg: '#22252b', fg: '#ff6b6b' },
  yun: { name: 'YunExpress', bg: '#0b6fb8', fg: '#fff' },
  px4: { name: '4PX', bg: '#1c4fa0', fg: '#fff' },
  cainiao: { name: 'Cainiao', bg: '#1565d8', fg: '#fff' },
  chinapost: { name: 'China Post', bg: '#00703c', fg: '#fff' },
  ems: { name: 'EMS', bg: '#f28c00', fg: '#1d1000' },
  other: { name: 'Other', bg: '#33465e', fg: '#fff' }
};
const BY_NAME = Object.fromEntries(Object.entries(COURIERS).map(([k, c]) => [c.name, k]));

/* 17TRACK status: [group, label key]. Anything not listed is treated as having no tracking. */
export const STATUS = {
  'In Transit': ['way', 'sTransit'], 'Ready to be Picked Up': ['collect', 'sPickup'], Undelivered: ['attention', 'sUndelivered'],
  Alert: ['attention', 'sAlert'], Expired: ['attention', 'sExpired'], Delivered: ['done', 'sDelivered'], 'Not Found': ['waiting', 'sNotFound']
};

export const TEXT = {
  en: {
    title: 'Deliveries', way: 'On the way', collect: 'Ready to collect', attention: 'Needs attention', done: 'Delivered', waiting: 'No tracking yet', everyone: 'Everyone', current: 'Current parcels', history: 'Delivery history',
    sTransit: 'In transit', sPickup: 'Ready to collect', sUndelivered: 'Delivery attempt failed', sAlert: 'Problem reported', sExpired: 'Tracking expired', sDelivered: 'Delivered', sNotFound: 'No tracking found yet',
    add: 'Add a parcel', number: 'Tracking number', who: 'For', courier: 'Courier', item: 'What is it?', save: 'Add parcel', saving: 'Adding', cancel: 'Cancel', close: 'Close', door: 'Front door camera',
    archive: 'Archive', archiveAsk: 'Once archived, this parcel leaves this page.', archiveYes: 'Archive it', archiveBad: 'Could not archive this parcel.',
    loading: 'Loading parcels', notsetup: '17TRACK is not set up', notsetupHow: 'Add the 17TRACK integration in Home Assistant to start tracking.',
    unavailable: 'Parcels cannot be read right now', unavailableHow: 'Older details are hidden so nothing out of date is shown. It will try again shortly.', retry: 'Try again',
    empty: 'No parcels', emptyHow: 'Add a tracking number and it will appear here.', nomatch: 'No parcels match', notime: 'Time not recorded', noupdate: 'No update yet', whonone: 'Recipient not set', couriernone: 'Courier not set', unnamed: 'Unnamed parcel', sAdded: 'Added', needs: 'Needs you', rest: 'Other parcels', stale: 'No update for {n} days', quiet: 'Nothing on the way',
    chosen: 'Courier chosen by you', original: 'Courier message', ends: 'Number ending', checked: 'Last checked', nodate: '17TRACK does not give a delivery date here.', histnote: 'Shows delivered parcels that have not been archived.',
    privacy: 'The recipient, courier and item are saved in your 17track.net account.',
    added: 'Parcel added.', noname: 'Parcel added, but its name was not saved.', failed: 'Could not add this parcel.', unsure: 'Could not confirm the parcel was added. Check the list before trying again.', already: 'This number is already on the list.', badnumber: 'Check the tracking number.'
  },
  zh: {
    title: ['包裹中心', 'baau1 gwo2 zung1 sam1'], way: ['運送中', 'wan6 sung3 zung1'], collect: ['可領取', 'ho2 ling5 ceoi2'], attention: ['需要處理', 'seoi1 jiu3 cyu2 lei5'], done: ['已送達', 'ji5 sung3 daat6'],
    waiting: ['未有追蹤', 'mei6 jau5 zeoi1 zung1'], everyone: ['所有人', 'so2 jau5 jan4'], current: ['現時包裹', 'jin6 si4 baau1 gwo2'], history: ['送件記錄', 'sung3 gin6 gei3 luk6'],
    sTransit: ['運送中', 'wan6 sung3 zung1'], sPickup: ['可領取', 'ho2 ling5 ceoi2'], sUndelivered: ['派送失敗', 'paai3 sung3 sat1 baai6'], sAlert: ['出現問題', 'ceot1 jin6 man6 tai4'],
    sExpired: ['追蹤已過期', 'zeoi1 zung1 ji5 gwo3 kei4'], sDelivered: ['已送達', 'ji5 sung3 daat6'], sNotFound: ['未有追蹤資料', 'mei6 jau5 zeoi1 zung1 zi1 liu2'],
    add: ['新增包裹', 'san1 zang1 baau1 gwo2'], number: ['追蹤號碼', 'zeoi1 zung1 hou6 maa5'], who: ['收件人', 'sau1 gin6 jan4'], courier: ['速遞公司', 'cuk1 dai6 gung1 si1'], item: ['物品', 'mat6 ban2'],
    save: ['新增', 'san1 zang1'], saving: ['新增中', 'san1 zang1 zung1'], cancel: ['取消', 'ceoi2 siu1'], close: ['關閉', 'gwaan1 bai3'], door: ['門口鏡頭', 'mun4 hau2 geng3 tau4'],
    archive: ['封存', 'fung1 cyun4'], archiveAsk: ['封存後,包裹會從此頁消失。', 'fung1 cyun4 hau6 baau1 gwo2 wui5 cung4 ci2 jip6 siu1 sat1'], archiveYes: ['確定封存', 'kok3 ding6 fung1 cyun4'], archiveBad: ['未能封存', 'mei6 nang4 fung1 cyun4'],
    loading: ['載入中', 'zoi3 jap6 zung1'], notsetup: ['未設定 17TRACK', 'mei6 cit3 ding6'], notsetupHow: ['請在 Home Assistant 加入 17TRACK。', 'cing2 zoi6 gaa1 jap6'],
    unavailable: ['無法讀取包裹', 'mou4 faat3 duk6 ceoi2 baau1 gwo2'], unavailableHow: ['不顯示舊資料。稍後會再試。', 'bat1 hin2 si6 gau6 zi1 liu2 saau2 hau6 wui5 zoi3 si3'], retry: ['再試', 'zoi3 si3'],
    empty: ['沒有包裹', 'mut6 jau5 baau1 gwo2'], emptyHow: ['新增追蹤號碼後會在此顯示。', 'san1 zang1 zeoi1 zung1 hou6 maa5 hau6 wui5 zoi6 ci2 hin2 si6'], nomatch: ['沒有符合的包裹', 'mut6 jau5 fu4 hap6 dik1 baau1 gwo2'],
    notime: ['時間無記錄', 'si4 gaan3 mou4 gei3 luk6'], noupdate: ['未有更新', 'mei6 jau5 gang1 san1'], whonone: ['未設定收件人', 'mei6 cit3 ding6 sau1 gin6 jan4'], couriernone: ['未選速遞公司', 'mei6 syun2 cuk1 dai6 gung1 si1'], unnamed: ['未命名包裹', 'mei6 ming6 ming4 baau1 gwo2'], sAdded: ['已加入', 'ji5 gaa1 jap6'], needs: ['需要您處理', 'seoi1 jiu3 nei5 cyu2 lei5'], rest: ['其他包裹', 'kei4 taa1 baau1 gwo2'], stale: ['已 {n} 日未有更新', 'ji5 jat6 mei6 jau5 gang1 san1'], quiet: ['沒有運送中的包裹', 'mut6 jau5 wan6 sung3 zung1 dik1 baau1 gwo2'],
    chosen: ['速遞公司由您選擇', 'cuk1 dai6 gung1 si1 jau4 nei5 syun2 zaak6'], original: ['速遞公司原文', 'cuk1 dai6 gung1 si1 jyun4 man4'], ends: ['尾號', 'mei5 hou6'], checked: ['上次更新', 'soeng6 ci3 gang1 san1'],
    nodate: ['17TRACK 在此不提供送達日期。', 'zoi6 ci2 bat1 tai4 gung1 sung3 daat6 jat6 kei4'], histnote: ['只包括未封存的已送達包裹。', 'zi2 baau1 kut3 mei6 fung1 cyun4 dik1 ji5 sung3 daat6 baau1 gwo2'],
    privacy: ['收件人、速遞公司及物品名稱會存於您的 17track.net 帳戶。', 'sau1 gin6 jan4 cuk1 dai6 gung1 si1 kap6 mat6 ban2 ming4 cing1 wui5 cyun4 jyu1 nei5 dik1 zoeng3 wu6'],
    added: ['已新增。', 'ji5 san1 zang1'], noname: ['已新增,但未能儲存名稱。', 'ji5 san1 zang1 daan6 mei6 nang4 cyu5 cyun4 ming4 cing1'], failed: ['未能新增。', 'mei6 nang4 san1 zang1'],
    unsure: ['無法確認是否已新增,請先查看再試。', 'mou4 faat3 kok3 jing6 si6 fau2 ji5 san1 zang1 cing2 sin1 caa4 hon3 zoi3 si3'], already: ['此號碼已在名單上。', 'ci2 hou6 maa5 ji5 zoi6 ming4 daan1 soeng6'], badnumber: ['請檢查追蹤號碼。', 'cing2 gim2 caa4 zeoi1 zung1 hou6 maa5']
  }
};

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();

export const packName = ({ who, courier, item }) =>
  [clean(who).replace(/\s*·\s*/g, ' ') || '–', (COURIERS[courier] || COURIERS.other).name, clean(item)].join(SEP);
export const unpackName = text => {
  const raw = clean(text), [who, name, ...rest] = raw.split(SEP), courier = BY_NAME[name];
  return courier && rest.length ? { who: who === '–' ? '' : who, courier, item: rest.join(SEP) } : { who: '', courier: '', item: raw };
};
export const group = s => STATUS[s]?.[0] || 'waiting';
export const mask = n => { const s = clean(n); return s.length > 4 ? '•••• ' + s.slice(-4) : ''; };
/* The integration sends 1970 when 17TRACK gave no time. */
export const when = s => { const d = new Date(s || NaN); return isNaN(d) || d.getUTCFullYear() < 2000 ? null : d; };
export const viewState = ({ loading, entry, error, packages }) =>
  loading ? 'loading' : !entry ? 'notsetup' : error || !Array.isArray(packages) ? 'unavailable' : packages.length ? 'ready' : 'empty';

/* Three steps, from the status alone. A problem replaces the middle step, because how far the parcel got is not known. */
export const steps = s => {
  const g = group(s), bad = g === 'attention';
  return { keys: ['sAdded', bad ? 'attention' : 'way', g === 'collect' ? 'collect' : 'done'], at: { waiting: 0, way: 1, attention: 1, collect: 2, done: 2 }[g], bad };
};
/* Whole days since the last update, once it reaches five. Courier times carry no time zone, so this can be out by part of a day. */
export const staleDays = (p, now = new Date()) => { const d = when(p.timestamp), n = d && group(p.status) !== 'done' ? Math.floor((now - d) / 864e5) : 0; return n >= 5 ? n : 0; };
export const splitUrgent = list => { const hot = p => ['attention', 'collect'].includes(group(p.status)); return { big: list.filter(hot), rest: list.filter(p => !hot(p)) }; };
const SCENE = { attention: 'missed.webp', collect: 'locker.webp', way: 'van.webp', waiting: 'doorstep-empty.webp', done: 'doorstep.webp' };
export const scene = (state, packages, pick) => state !== 'ready' ? 'doorstep-empty.webp' : pick === 'done' ? 'opened.webp' : SCENE[pick || RANK.find(g => packages.some(p => group(p.status) === g))] || 'doorstep.webp';

const tidy = n => String(n ?? '').replace(/\s+/g, '').toUpperCase();
/* Adding is two steps inside 17TRACK (add, then name), so the list is read again to report what really happened. */
export const addParcel = async ({ number, who, courier, item, add, list }) => {
  const n = tidy(number), name = packName({ who, courier, item }), find = l => l.find(p => tidy(p.tracking_number) === n);
  if (!/^[A-Z0-9-]{5,50}$/.test(n)) return 'badnumber';
  try { if (find(await list())) return 'already'; } catch (e) { return 'failed'; }
  let threw = false; try { await add(n, name); } catch (e) { threw = true; }
  let hit; try { hit = find(await list()); } catch (e) { return 'unsure'; }
  return hit ? clean(hit.friendly_name) === name ? 'added' : 'noname' : threw ? 'failed' : 'unsure';
};

/* Jyutping above each character. */
const ruby = ([han, jp]) => { const s = jp.match(/[a-z]+[1-6]/g) || []; let i = 0; return [...han].map(c => /[\u3400-\u9fff]/.test(c) ? `<ruby>${c}<rt>${s[i++] || ''}</rt></ruby>` : esc(c)).join(''); };

const ART = f => new URL(f, import.meta.url).href;
const ICON = { way: '→', collect: '⌂', attention: '!', done: '✓', waiting: '…' };
const SHOW = ['way', 'collect', 'attention', 'done'];
const RANK = ['attention', 'collect', 'way', 'waiting', 'done'];

const CSS = `
:host{display:block;container-type:inline-size;--ink:#eef3fa;--dim:#b3c0d1;--line:#ffffff1f;--glass:#101c2dd9;--lift:#1a2a40;--blue:#5aa9ff;--way:#5aa9ff;--collect:#f5c04e;--attention:#ff8f7a;--done:#63d8a0;--waiting:#a9b7c9;
 font-family:var(--primary-font-family,Inter,system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif);color:var(--ink);font-size:16px;line-height:1.45}
*{box-sizing:border-box;min-width:0}h2,h3,p{margin:0}button,input,select{font:inherit;color:inherit}
button{background:none;border:0;cursor:pointer;min-height:48px;transition:transform .12s,filter .12s}button:active{transform:scale(.97);filter:brightness(1.15)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid var(--blue);outline-offset:2px}button:disabled{opacity:.6;cursor:default}
ruby{ruby-align:center;ruby-position:over}rt{font-size:max(.55em,11px);color:var(--dim);font-weight:500;padding:0 3px;letter-spacing:0}.zh{line-height:2}
h2{font-size:34px;line-height:1.15;font-weight:720}h3{font-size:20px;line-height:1.25;font-weight:650}.zh h2,.zh h3{line-height:1.9}
.dim{color:var(--dim);font-size:15px}.glass{background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:18px}
.hero{position:relative;overflow:hidden;border-radius:22px;border:1px solid var(--line);background:#0b1a2e;min-height:270px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;padding:24px}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:72% 42%}.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#07101cf0 0,#07101cb0 42%,#07101c26 75%),linear-gradient(0deg,#07101cb8,transparent 55%)}
.hero>div{position:relative;z-index:1}.acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
.pri{background:var(--blue);color:#06182c;font-weight:650;border-radius:14px;padding:0 20px}.pri rt{color:#06182c}.sec{background:#101c2de0;border:1px solid #ffffff38;border-radius:14px;padding:0 18px;font-weight:600}
.sum{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sum button{display:flex;align-items:center;gap:12px;text-align:left;background:#0c1828e6;border:1px solid var(--line);border-radius:16px;padding:10px 14px}
.sum b{flex:none;font-size:30px;line-height:1;font-variant-numeric:tabular-nums;color:var(--c)}.sum span{font-weight:600;line-height:1.25}.zh .sum span{line-height:1.8}.sum [aria-pressed=true]{border-color:var(--c);box-shadow:inset 0 0 0 1px var(--c)}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.chips button{background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:0 18px;font-weight:600}.chips [aria-pressed=true]{background:var(--blue);color:#06182c}.chips [aria-pressed=true] rt{color:#06182c}
.cap{font-size:18px;font-weight:650;margin:22px 0 10px}.grid{display:grid;gap:14px}
.card{display:flex;flex-direction:column;gap:12px;border-top:3px solid var(--c)}.row{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
.st{display:inline-flex;align-items:center;gap:8px;color:var(--c);font-weight:650}.st i{font-style:normal;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--c);color:#07101c;font-weight:800;line-height:1;flex:none}
.bdg{display:inline-block;border-radius:8px;padding:3px 10px;font-weight:700;font-size:14px;line-height:1.5}.who{border:1px solid #ffffff38;border-radius:8px;padding:2px 10px;font-weight:600;font-size:15px}
.card h3{overflow-wrap:anywhere}.msg{overflow-wrap:anywhere}.end{margin-top:auto;border-top:1px solid var(--line);padding-top:10px}.lnk{color:var(--blue);font-weight:600;padding:0 4px}.warn{color:var(--attention)}
.note{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:14px}.state{display:grid;gap:10px;justify-items:start;margin-top:16px;padding:24px}.foot{margin-top:20px;display:grid;gap:4px}
dialog{width:min(560px,calc(100vw - 24px));max-height:90vh;overflow:auto;border:1px solid var(--line);border-radius:22px;background:#0f1a2a;color:var(--ink);padding:22px}dialog::backdrop{background:#030810cc}
form{display:grid;gap:14px;margin-top:14px}label{display:grid;gap:6px;font-weight:600}input,select{min-height:50px;width:100%;border-radius:12px;border:1px solid #ffffff4d;background:#07101c;padding:0 14px;font-size:17px}option{background:#0f1a2a;color:#eef3fa}
.line{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));list-style:none;margin:2px 0;padding:0;font-size:14px;color:var(--dim);text-align:center}.line li{position:relative;padding-top:24px;line-height:1.3}.zh .line li{line-height:1.9;padding-top:34px}
.line li::before{content:"";position:absolute;top:3px;left:calc(50% - 8px);width:16px;height:16px;border-radius:50%;background:#0f1a2a;border:2px solid #ffffff4d;z-index:1}.line li+li::after{content:"";position:absolute;top:10px;right:50%;width:100%;height:2px;background:#ffffff33}
.line .on{color:var(--ink)}.line .on::before{background:var(--c);border-color:var(--c)}.line .on+.on::after{background:var(--c)}.line .now{font-weight:650}
.old{align-self:flex-start;border:1px solid var(--collect);color:var(--collect);border-radius:8px;padding:2px 10px;font-weight:600;font-size:15px}.old rt{color:var(--collect)}
.big{display:grid;gap:14px;margin-bottom:6px}.big .card{padding:0;overflow:hidden;gap:0}.big .pic{width:100%;height:150px;object-fit:cover;object-position:78% 45%;display:block}.big .in{display:flex;flex-direction:column;gap:12px;padding:20px;flex:1}.big h3{font-size:26px}
.mini{position:relative;overflow:hidden;display:block;width:100%;min-height:132px;text-align:left;border-radius:18px;border:1px solid var(--line);background:#0b1a2e;padding:18px}.mini img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:78% 45%}.mini::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#07101cf2 0,#07101cc4 55%,#07101c40)}.mini>span{position:relative;z-index:1;display:block}.mini .n{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:10px;font-weight:600}.mini .n b{color:var(--c);font-size:22px;margin-right:6px}.mini .ttl{font-size:20px;font-weight:650}
@container(min-width:620px){.big .card{flex-direction:row}.big .pic{width:34%;height:auto;min-height:100%}}
@container(min-width:1000px){.big.two{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container(min-width:620px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container(min-width:860px){.sum{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}.hero{min-height:330px;padding:28px}}
@container(min-width:1120px){.grid{grid-template-columns:repeat(3,minmax(0,1fr))}h2{font-size:40px}}
@container(max-width:480px){.sum button{padding:10px;gap:10px}.sum b{font-size:24px}.hero{padding:18px}.glass{padding:16px}}
@media(prefers-reduced-motion:reduce){button{transition:none}button:active{transform:none}}`;

export class CasaRayDeliveriesCard extends (globalThis.HTMLElement || Object) {
  constructor() {
    super(); this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><div id="v"></div><dialog></dialog>`;
    this.l = 'en'; this.pick = ''; this.who = ''; this.loading = true; this.run = 0;
    this.shadowRoot.addEventListener('click', e => this.tap(e));
    this.shadowRoot.addEventListener('submit', e => { e.preventDefault(); this.submit(e.target); });
  }
  setConfig(c) {
    if (!c?.language_entity) throw new Error('casaray-deliveries-card needs "language_entity", this board\'s own language helper');
    this.c = { ...c, recipients: (Array.isArray(c.recipients) ? c.recipients : []).map(clean).filter(Boolean) };
  }
  getCardSize() { return this.c?.compact ? 3 : 14; }
  getGridOptions() { return this.c?.compact ? { columns: 12, min_columns: 6 } : { columns: 'full' }; }
  set hass(h) {
    this.h = h; const l = h?.states?.[this.c?.language_entity]?.state === 'on' ? 'zh' : 'en', e = this.find();
    if (e !== this.entry || !this.begun) { this.begun = true; this.entry = e; this.load(); }
    if (l !== this.l) { this.l = l; this.draw(); }
  }
  connectedCallback() { clearInterval(this.timer); this.timer = setInterval(() => this.load(), 6e5); if (this.begun) this.load(); }
  disconnectedCallback() { clearInterval(this.timer); }
  /* Read from the device list, which every signed-in user has; the integration list is for administrators only. */
  find() {
    if (this.c?.config_entry_id) return this.c.config_entry_id;
    const d = Object.values(this.h?.devices || {}).find(x => x.identifiers?.some(i => i[0] === 'seventeentrack'));
    return d ? d.primary_config_entry || d.config_entries?.[0] || null : null;
  }
  call(service, data = {}, reply) {
    return this.h.callWS({ type: 'call_service', domain: 'seventeentrack', service, service_data: { config_entry_id: this.entry, ...data }, ...(reply ? { return_response: true } : {}) });
  }
  async list() { const r = await this.call('get_packages', {}, true), p = r?.response?.packages; if (!Array.isArray(p)) throw Error('no list'); return p; }
  async load() {
    if (!this.h) return; const run = ++this.run;
    if (!this.entry) { this.loading = false; this.packages = null; return this.draw(); }
    let p = null; try { p = await this.list(); } catch (e) { /* shown as unavailable */ }
    if (run !== this.run) return;
    this.loading = false; this.error = !p; this.packages = p; if (p) this.at = new Date(); this.draw();
  }
  t(k) { return this.l === 'zh' ? ruby(TEXT.zh[k]) : esc(TEXT.en[k]); }
  /* Chinese mode uses figures only, so no date character appears without Jyutping. */
  clock(d, timeZone) { return new Intl.DateTimeFormat('en-AU', this.l === 'zh' ? { timeZone, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { timeZone, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(d); }
  /* Shown with the clock 17TRACK published: the integration drops the courier's time zone, so converting it could be wrong by hours. */
  time(s) { const d = when(s); return d ? esc(this.clock(d, 'UTC')) : this.t('notime'); }
  badge(k) { return k ? `<span class="bdg" style="background:${COURIERS[k].bg};color:${COURIERS[k].fg}">${k === 'other' ? this.t('courier') + ': ' : ''}${esc(COURIERS[k].name)}</span>` : `<span class="dim">${this.t('couriernone')}</span>`; }
  line(p) {
    const x = steps(p.status);
    return `<ol class="line">${x.keys.map((k, i) => `<li class="${i <= x.at ? 'on' : ''}${i === x.at ? ' now' : ''}"${i === x.at ? ' aria-current="step"' : ''}>${this.t(k)}</li>`).join('')}</ol>`;
  }
  parcel(p, big) {
    const n = unpackName(p.friendly_name), g = group(p.status), end = mask(p.tracking_number), i = this.packages.indexOf(p), old = staleDays(p);
    const body = `<div class="row"><span class="st"><i aria-hidden="true">${ICON[g]}</i><span>${STATUS[p.status] ? this.t(STATUS[p.status][1]) : `${this.t('waiting')}${p.status ? ` (${esc(p.status)})` : ''}`}</span></span>${n.who ? `<span class="who">${esc(n.who)}</span>` : `<span class="dim">${this.t('whonone')}</span>`}</div>
    <h3>${esc(n.item) || this.t('unnamed')}</h3><div>${this.badge(n.courier)}</div>${this.line(p)}${old ? `<span class="old">${this.t('stale').replace('{n}', old)}</span>` : ''}
    <div class="msg">${p.info_text ? `<span class="dim">${this.t('original')}</span><br>${esc(p.info_text)}` : this.t('noupdate')}${p.location ? `<br><span class="dim">${esc(p.location)}</span>` : ''}</div>
    <div class="row end dim"><span>${this.time(p.timestamp)}${end ? `<br>${this.t('ends')} ${esc(end.slice(-4))}` : ''}</span><button class="lnk" data-arch="${i}">${this.t('archive')}</button></div>`;
    return `<article class="glass card" style="--c:var(--${g})">${big ? `<img class="pic" src="${ART(SCENE[g])}" alt=""><div class="in">${body}</div>` : body}</article>`;
  }
  /* Small tile for the Home page: counts only, no item names or numbers. */
  compact(s) {
    const n = g => (this.packages || []).filter(p => group(p.status) === g).length, live = ['attention', 'collect', 'way', 'waiting'].filter(n);
    const say = s === 'ready' ? live.length ? live.map(g => `<span style="--c:var(--${g})"><b>${n(g)}</b>${this.t(g)}</span>`).join('') : this.t('quiet') : this.t(s);
    return `<button class="mini" data-go data-k="go"><img src="${ART(scene(s, this.packages || []))}" alt=""><span class="ttl">${this.t('title')}</span><span class="n">${say}</span></button>`;
  }
  state(k) {
    const more = { notsetup: 'notsetupHow', unavailable: 'unavailableHow', empty: 'emptyHow' }[k];
    return `<div class="glass state" role="status"><h3>${this.t(k)}</h3>${more ? `<p class="dim">${this.t(more)}</p>` : ''}${k === 'unavailable' ? `<button class="sec" data-retry>${this.t('retry')}</button>` : ''}</div>`;
  }
  draw() {
    if (!this.c) return; const t = k => this.t(k), v = this.shadowRoot.getElementById('v'), at = this.shadowRoot.activeElement?.dataset?.k;
    const s = viewState(this), ok = s === 'ready' || s === 'empty', all = this.packages || [];
    if (this.c.compact) { v.className = this.l; v.innerHTML = this.compact(s); if (at) v.querySelector('button').focus({ preventScroll: true }); return; }
    const names = [...new Set([...this.c.recipients, ...all.map(p => unpackName(p.friendly_name).who).filter(Boolean)])]; if (!names.includes(this.who)) this.who = '';
    const mine = all.filter(p => !this.who || unpackName(p.friendly_name).who === this.who), count = g => mine.filter(p => group(p.status) === g).length;
    const shown = mine.filter(p => this.pick ? group(p.status) === this.pick : group(p.status) !== 'done')
      .sort((a, b) => RANK.indexOf(group(a.status)) - RANK.indexOf(group(b.status)) || (when(b.timestamp) || 0) - (when(a.timestamp) || 0));
    const { big, rest } = this.pick ? { big: [], rest: shown } : splitUrgent(shown);
    const tiles = [...SHOW, ...(count('waiting') || this.pick === 'waiting' ? ['waiting'] : [])];
    const pic = scene(s, mine, this.pick); v.className = this.l; v.innerHTML = `<section class="hero"><img src="${ART(pic)}"${pic === 'missed.webp' ? ' style="object-position:72% 22%"' : ''} alt="">
      <div><h2>${t('title')}</h2><div class="acts">${ok ? `<button class="pri" data-add data-k="add">${t('add')}</button>` : ''}${this.c.front_door_path ? `<button class="sec" data-door data-k="door">${t('door')}</button>` : ''}</div></div>
      ${ok ? `<div class="sum">${tiles.map(g => `<button style="--c:var(--${g})" data-pick="${g}" data-k="p${g}" aria-pressed="${this.pick === g}"><b>${count(g)}</b><span>${t(g)}</span></button>`).join('')}</div>` : ''}</section>
      ${this.note ? `<div class="glass note" role="status"><span class="${this.note === 'added' ? '' : 'warn'}">${t(this.note)}</span><button class="lnk" data-hush>${t('close')}</button></div>` : ''}
      ${s !== 'ready' ? this.state(s) : `${names.length ? `<div class="chips">${['', ...names].map((n, i) => `<button data-who="${i}" data-k="w${i}" aria-pressed="${this.who === n}">${n ? esc(n) : t('everyone')}</button>`).join('')}</div>` : ''}
      ${big.length ? `<p class="cap">${t('needs')}</p><div class="big${big.length > 1 ? ' two' : ''}">${big.map(p => this.parcel(p, true)).join('')}</div>` : ''}
      ${rest.length || !big.length ? `<p class="cap">${t(this.pick === 'done' ? 'history' : this.pick || (big.length ? 'rest' : 'current'))}</p>` : ''}${this.pick === 'done' ? `<p class="dim" style="margin:-4px 0 12px">${t('histnote')}</p>` : ''}
      ${rest.length ? `<div class="grid">${rest.map(p => this.parcel(p)).join('')}</div>` : big.length ? '' : `<div class="glass">${t('nomatch')}</div>`}`}
      ${ok ? `<div class="foot dim"><p>${t('checked')}: ${esc(this.clock(this.at, 'Australia/Melbourne'))}</p><p>${t('nodate')}</p>${s === 'ready' ? `<p>${t('chosen')}</p>` : ''}</div>` : ''}`;
    this.names = names; if (at) v.querySelector(`[data-k="${at}"]`)?.focus({ preventScroll: true });
  }
  get box() { return this.shadowRoot.querySelector('dialog'); }
  form() {
    const t = k => this.t(k), who = this.names || [];
    this.box.className = this.l; this.box.innerHTML = `<h3>${t('add')}</h3><form><label><span>${t('number')}</span><input name="number" required maxlength="60" autocomplete="off" autocapitalize="characters" spellcheck="false" autofocus></label>
    <label><span>${t('item')}</span><input name="item" required maxlength="60" autocomplete="off"></label>
    <label><span>${t('who')}</span><select name="who"><option value="">${this.l === 'zh' ? '–' : esc(TEXT.en.whonone)}</option>${who.map(n => `<option>${esc(n)}</option>`).join('')}</select></label>
    <label><span>${t('courier')}</span><select name="courier">${Object.entries(COURIERS).map(([k, c]) => `<option value="${k}"${k === 'other' ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <p class="dim">${t('privacy')}</p><p class="warn" role="alert" hidden></p><div class="acts" style="margin:0"><button class="pri">${t('save')}</button><button type="button" class="sec" data-close>${t('cancel')}</button></div></form>`;
    this.box.showModal();
  }
  async submit(f) {
    if (this.busy) return; this.busy = true; const b = f.querySelector('.pri'), d = Object.fromEntries(new FormData(f)); b.disabled = true; b.innerHTML = this.t('saving');
    const r = await addParcel({ ...d, add: (n, name) => this.call('add_package', { package_tracking_number: n, package_friendly_name: name }), list: () => this.list() });
    this.busy = false; b.disabled = false; b.innerHTML = this.t('save');
    if (['badnumber', 'already', 'failed'].includes(r)) { const e = f.querySelector('[role=alert]'); e.hidden = false; e.innerHTML = this.t(r); return; }
    this.box.close(); this.note = r; this.load(); this.draw();
  }
  ask(p) {
    const n = unpackName(p.friendly_name); this.going = p.tracking_number; this.box.className = this.l;
    this.box.innerHTML = `<h3>${esc(n.item) || this.t('archive')}</h3><p style="margin:10px 0">${this.t('archiveAsk')}</p><p class="warn" role="alert" hidden></p><div class="acts"><button class="pri" data-yes>${this.t('archiveYes')}</button><button class="sec" data-close autofocus>${this.t('cancel')}</button></div>`;
    this.box.showModal();
  }
  async archive(b) {
    b.disabled = true;
    try { await this.call('archive_package', { package_tracking_number: this.going }); this.box.close(); this.note = ''; this.load(); }
    catch (e) { b.disabled = false; const w = this.box.querySelector('[role=alert]'); w.hidden = false; w.innerHTML = this.t('archiveBad'); }
  }
  tap(e) {
    const b = e.target.closest?.('button'); if (!b) return; const q = b.dataset;
    if ('close' in q) return this.box.close();
    if ('yes' in q) return this.archive(b);
    if ('add' in q) return this.form();
    if (q.arch) return this.ask(this.packages[q.arch]);
    if ('retry' in q) { this.loading = true; this.draw(); return this.load(); }
    const to = 'door' in q ? this.c.front_door_path : 'go' in q ? this.c.navigation_path : '';
    if (to) { history.pushState(null, '', to); return window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }
    if ('hush' in q) this.note = ''; else if (q.pick) this.pick = this.pick === q.pick ? '' : q.pick; else if (q.who) this.who = ['', ...this.names][q.who]; else return;
    this.draw();
  }
}
if (globalThis.customElements && !customElements.get('casaray-deliveries-card')) {
  customElements.define('casaray-deliveries-card', CasaRayDeliveriesCard);
  (window.customCards ||= []).push({ type: 'casaray-deliveries-card', name: 'CasaRay Deliveries', description: 'Parcels tracked by 17TRACK' });
}
