// Casa · iPhone (casa-v4) mock-up layout transform, 19/12/26.
// Run in the browser on the Home Assistant page:  cfg = casaMockupLayout(cfg)
// Keeps every existing card, entity and EN/ZH behaviour. On phones nothing moves.
// From 800px wide the page widens into the CasaRay mock-up layout: panels flow in
// 2 to 4 columns (3 from 1400px, 4 from 1800px), chip rows go wide, and from 1100px a CasaRay sidebar appears
// that links only to Casa · iPhone's own pages (no other dashboard).
function casaMockupLayout(input) {
  const cfg = JSON.parse(JSON.stringify(input));
  const BASE = '/casa-v4/';
  const ZH = "states['input_boolean.halo_iphone_chinese'] && states['input_boolean.halo_iphone_chinese'].state === 'on'";

  // 1. Purifier tiles: SmartThings entities are dead, LocalThings ones are live.
  let s = JSON.stringify(cfg);
  // Purifier tiles move to the LocalThings purifier; Hue power and energy sensors were re-registered with a _2 suffix.
  const swaps = [
    ['fan.living_room_air_purifier', 'fan.living_air_purifier'],
    ['switch.living_room_air_purifier', 'switch.living_air_purifier_power'],
    ['sensor.living_room_air_purifier_pm2_5', 'sensor.living_air_purifier_fine_dust'],
    ['sensor.living_room_air_purifier_pm10', 'sensor.living_air_purifier_dust'],
    ['sensor.living_room_air_purifier_pm1', 'sensor.living_air_purifier_super_fine_dust'],
    ['sensor.parents_hue_strip_power', 'sensor.parents_hue_strip_power_2'],
    ['sensor.parents_hue_strip_energy', 'sensor.parents_hue_strip_energy_2'],
    ['sensor.dining_light_left_power', 'sensor.dining_light_left_power_2'],
    ['sensor.dining_light_left_energy', 'sensor.dining_light_left_energy_2'],
    ['sensor.dining_light_right_power', 'sensor.dining_light_right_power_2'],
    ['sensor.dining_light_right_energy', 'sensor.dining_light_right_energy_2'],
    ['sensor.living_room_inner_left_power', 'sensor.living_room_inner_left_power_2'],
    ['sensor.living_room_inner_left_energy', 'sensor.living_room_inner_left_energy_2'],
    ['sensor.living_room_outter_left_power', 'sensor.living_room_outter_left_power_2'],
    ['sensor.living_room_outter_left_energy', 'sensor.living_room_outter_left_energy_2'],
    ['sensor.living_room_outter_right_power', 'sensor.living_room_outter_right_power_2'],
    ['sensor.living_room_outter_right_energy', 'sensor.living_room_outter_right_energy_2'],
  ];
  for (const [a, b] of swaps) s = s.replace(new RegExp(a.replace(/\./g, '\\.') + '(?![a-z0-9_])', 'g'), b);
  const out = JSON.parse(s);

  // 2. Unused board switcher template that linked to other dashboards.
  if (out.button_card_templates) delete out.button_card_templates.halo_left_menu;

  // 3. Sidebar item template.
  out.button_card_templates.casa_side_item = {
    show_state: false, show_label: false, show_name: true, show_icon: true,
    variables: { active: false },
    styles: {
      card: [
        { height: '40px' }, { padding: '0 12px' }, { 'border-radius': '12px' },
        { border: "[[[ return variables.active ? '1px solid rgba(76,155,255,.45)' : '1px solid transparent' ]]]" },
        { background: "[[[ return variables.active ? 'linear-gradient(90deg,rgba(76,155,255,.28),rgba(76,155,255,.10))' : 'transparent' ]]]" },
        { 'box-shadow': 'none' },
      ],
      grid: [{ 'grid-template-areas': '"i n"' }, { 'grid-template-columns': '26px 1fr' }, { 'column-gap': '10px' }],
      icon: [{ width: '20px' }, { color: "[[[ return variables.active ? '#4c9bff' : '#9aabba' ]]]" }],
      name: [{ 'justify-self': 'start' }, { 'font-size': '14px' }, { 'font-weight': "[[[ return variables.active ? '600' : '500' ]]]" },
             { color: "[[[ return variables.active ? '#e9f0f6' : '#c4d1dc' ]]]" }],
    },
  };

  const NAV = [
    ['home', 'mdi:home-outline', 'Home', '主页'],
    ['rooms', 'mdi:floor-plan', 'Rooms', '房间'],
    ['energy', 'mdi:lightning-bolt-outline', 'Energy', '用电'],
    ['security', 'mdi:shield-check-outline', 'Security', '保安'],
    ['cameras', 'mdi:cctv', 'Cameras', '摄像头'],
    ['climate', 'mdi:thermometer', 'Climate', '空调'],
    ['entertainment', 'mdi:television-play', 'Entertainment', '娱乐'],
    ['bills', 'mdi:receipt-text-outline', 'Bills', '账单'],
    ['automations', 'mdi:robot-outline', 'Automations', '自动化'],
    ['people', 'mdi:account-multiple-outline', 'People', '人员'],
    ['house-health', 'mdi:heart-pulse', 'House Health', '家居状况'],
    ['alerts', 'mdi:bell-outline', 'Alerts', '通知'],
  ];
  const ROOMS = ['living-room', 'parents-room', 'kitchen', 'ray-bedroom', 'dining', 'guest-room', 'garage'];
  const section = (p) => {
    if (ROOMS.includes(p)) return 'rooms';
    if (p.startsWith('bills')) return 'bills';
    if (p.startsWith('camera-')) return 'cameras';
    if (p === 'family' || p === 'tracked-devices') return 'people';
    if (p === 'network') return 'house-health';
    return p;
  };
  const sidebar = (path) => ({
    type: 'vertical-stack',
    card_mod: { style: '#root{gap:3px!important;padding:10px;border-radius:16px;border:1px solid #1e2e3c;background:linear-gradient(165deg,#0f1c28 0%,#0a151f 60%,#08121b 100%)} #root>*{margin:0!important}' },
    cards: NAV.map(([p, icon, en, zh]) => ({
      type: 'custom:button-card', template: 'casa_side_item', icon,
      name: `[[[ return (${ZH}) ? '${zh}' : '${en}' ]]]`,
      variables: { active: section(path) === p },
      tap_action: { action: 'navigate', navigation_path: BASE + p },
    })).concat([{
      type: 'custom:button-card', icon: 'mdi:microphone', show_label: true,
      name: `[[[ return (${ZH}) ? 'CasaRay 助手' : 'CasaRay Assist' ]]]`,
      label: `[[[ return (${ZH}) ? '点按说话' : 'Tap to speak' ]]]`,
      tap_action: { action: 'assist' },
      styles: {
        card: [{ 'margin-top': '10px' }, { padding: '10px 12px' }, { 'border-radius': '14px' }, { border: '1px solid #1e2e3c' }, { background: 'rgba(76,155,255,.06)' }],
        grid: [{ 'grid-template-areas': '"n i" "l i"' }, { 'grid-template-columns': '1fr 40px' }],
        name: [{ 'justify-self': 'start' }, { 'font-size': '12px' }, { color: '#9aabba' }],
        label: [{ 'justify-self': 'start' }, { 'font-size': '13px' }, { color: '#4c9bff' }],
        icon: [{ width: '20px' }, { color: '#4c9bff' }, { padding: '9px' }, { 'border-radius': '50%' }, { background: 'rgba(76,155,255,.16)' }],
      },
    }]),
  });

  const kind = (c) => c.type === 'custom:button-card' ? String(c.template || '') : c.type;
  const wrap = (cards) => cards.length === 1 ? cards[0] : {
    type: 'vertical-stack',
    card_mod: { style: '#root{gap:9px!important} #root>*{margin:0!important}' },
    cards,
  };
  const wideGrid = (g) => {
    const n = (g.cards || []).length;
    if (n < 3) return g;
    const css = `@media (min-width:800px){#root{grid-template-columns:repeat(${Math.min(n, 5)},minmax(0,1fr))!important}}`;
    const st = g.card_mod && typeof g.card_mod.style === 'string' ? g.card_mod.style : '';
    g.card_mod = Object.assign({}, g.card_mod || {}, { style: (st + ' ' + css).trim() });
    return g;
  };

  for (const v of out.views) {
    const inner = v.cards[0].card.cards[0];
    const kids = inner.cards;
    if (String(inner.card_mod && inner.card_mod.style).includes('max-width:1680px')) continue; // already done
    const header = kids[0];
    const rest = kids.slice(1);
    let items, css;

    if (v.path === 'home' && rest.length === 20) {
      // Home follows the mock-up rows exactly (60-column grid).
      const r = rest;
      items = [r[0], r[1], wideGrid(r[2]), r[3], r[4], r[5], r[6], wrap([r[7], r[8]]), wrap([r[9], r[10]]),
               r[11], r[12], r[13], wrap([r[14], r[15]]), r[16], r[17], r[18], r[19]];
      const spans = [20, 20, 20, 12, 12, 12, 12, 12, 60, 15, 15, 15, 15, 20, 16, 14, 10];
      const mid = [30, 30, 60, 30, 30, 30, 30, 60, 60, 30, 30, 30, 30, 20, 20, 20, 60]; // 800-1399px: two panels a row
      css = '#root{gap:9px!important} #root>*{margin:0!important}'
        + ' @media (min-width:800px){#root{display:grid!important;grid-template-columns:repeat(60,minmax(0,1fr));column-gap:0!important;row-gap:14px!important;margin:0 -7px;align-items:stretch}'
        + ' #root>*{grid-column:span 30;min-width:0;padding:0 7px;box-sizing:border-box}'
        + ' ' + mid.map((n, i) => n === 30 ? '' : `#root>:nth-child(${i + 1}){grid-column:span ${n}}`).filter(Boolean).join(' ') + '}'
        + ' @media (min-width:1400px){' + spans.map((n, i) => `#root>:nth-child(${i + 1}){grid-column:span ${n}}`).join(' ') + '}';
    } else {
      const isHead = (c) => ['casa_plain', 'casa_panel'].includes(kind(c));
      const rooms = rest.filter((c) => kind(c) === 'casa_room').length;
      const lead = [];
      let i = 0;
      while (i < rest.length && !isHead(rest[i]) && !(rooms > 1 && kind(rest[i]) === 'casa_room')) lead.push(wideGrid(rest[i++]));
      let tail = null;
      let body = rest.slice(i);
      const last = body[body.length - 1];
      if (body.length > 1 && last && last.type === 'grid' && (last.cards || []).length <= 3) { tail = last; body = body.slice(0, -1); }
      const groups = [];
      for (const c of body) {
        const k = kind(c);
        const prev = groups.length ? groups[groups.length - 1] : null;
        const prevCard = prev ? prev[prev.length - 1] : null;
        const startNew = !prev || k === 'casa_plain' || k === 'casa_room' || k === 'casa_tile' && prevCard && kind(prevCard) === 'casa_room'
          || (k === 'casa_panel' && !(prevCard && prevCard.type === 'conditional') && !(prev.length === 1 && kind(prev[0]) === 'casa_plain'));
        if (startNew) groups.push([c]); else prev.push(c);
      }
      items = lead.concat(groups.map(wrap));
      if (tail) items.push(tail);
      const spanAll = [];
      for (let k = 1; k <= lead.length; k++) spanAll.push(k);
      if (tail) spanAll.push(items.length);
      css = '#root{gap:9px!important} #root>*{margin:0!important}'
        + ' @media (min-width:800px){#root{display:block!important;column-count:2;column-gap:14px}'
        + ' #root>*{display:block;break-inside:avoid;-webkit-column-break-inside:avoid;margin:0 0 14px!important}'
        + (spanAll.length ? ' ' + spanAll.map((n) => `#root>:nth-child(${n})`).join(',') + '{column-span:all;-webkit-column-span:all}' : '')
        + '} @media (min-width:1400px){#root{column-count:3}} @media (min-width:1800px){#root{column-count:4}}';
    }

    const content = { type: 'vertical-stack', card_mod: { style: css }, cards: items };
    const shell = {
      type: 'horizontal-stack',
      card_mod: { style: '#root{display:block!important} #root>*{margin:0!important;min-width:0} #root>:first-child{display:none!important}'
        + ' @media (min-width:1100px){#root{display:grid!important;grid-template-columns:204px minmax(0,1fr);gap:16px;align-items:start}'
        + ' #root>:first-child{display:block!important;position:sticky;top:calc(var(--header-height,56px) + 78px)}}' },
      cards: [sidebar(v.path), content],
    };
    inner.cards = [header, shell];
    const st = inner.card_mod.style;
    if (!st.includes('max-width:1680px')) inner.card_mod.style = st + ' @media (min-width:800px){#root{max-width:1680px!important;padding:0 16px calc(28px + env(safe-area-inset-bottom,0px))!important}}';
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = { casaMockupLayout };
