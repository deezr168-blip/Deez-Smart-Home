/* Halo iPad room standard (structure helpers).
 * Builds Lovelace card configs that follow the Atlas PC / Casa v4 room structure
 * while keeping Halo's own theme (only theme variables are used for colour).
 * No entity IDs live in this file: callers pass them in.
 */
(function (root) {
  const LANG = 'input_boolean.halo_ipad_chinese';
  const ZH = `const zh=states['${LANG}']&&states['${LANG}'].state==='on';`;
  const C = { on: 'var(--success-color,#43a047)', off: 'var(--disabled-color,#8a8f98)',
              standby: 'var(--warning-color,#fb8c00)', fault: 'var(--error-color,#e53935)' };

  // button-card styles want objects: ['a:b', {c:d}] -> [{a:b},{c:d}]
  const obj = l => l.map(x => { if (typeof x !== 'string') return x; const i = x.indexOf(':'); return { [x.slice(0, i).trim()]: x.slice(i + 1).trim() }; });
  function fix(c) {
    if (Array.isArray(c)) return c.map(fix);
    if (c && typeof c === 'object') {
      if (c.type === 'custom:button-card' && c.styles) {
        for (const k in c.styles) {
          if (Array.isArray(c.styles[k])) c.styles[k] = obj(c.styles[k]);
          else if (c.styles[k] && typeof c.styles[k] === 'object') for (const f in c.styles[k]) c.styles[k][f] = obj(c.styles[k][f]);
        }
      }
      for (const k in c) if (k !== 'styles' && typeof c[k] === 'object') fix(c[k]);
    }
    return c;
  }
  // "繁體 pīnyīn · English" in Chinese mode, English otherwise (for JS templates).
  const q = x => String(x).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const t = (tr, py, en) => `(zh?'${q(tr)} <span style=\\'opacity:.72;font-size:.85em\\'>${q(py)}</span> · ${q(en)}':'${q(en)}')`;

  /* 01 / Room artwork with readings: temperature/humidity top right, motion/occupancy bottom right.
   * A reading without a sensor stays blank. */
  function artCard(o) {
    const tr = `[[[ ${ZH}
      const num=e=>{const s=e&&states[e]; if(!s) return null; const v=parseFloat(s.state); return isNaN(v)?null:{v,u:s.attributes.unit_of_measurement||''};};
      const T=num(${JSON.stringify(o.temp || '')}), H=num(${JSON.stringify(o.hum || '')});
      if(!T&&!H) return '';
      const p=[]; if(T) p.push('<ha-icon icon="mdi:thermometer" style="--mdc-icon-size:16px"></ha-icon>'+T.v.toFixed(1)+T.u);
      if(H) p.push('<ha-icon icon="mdi:water-percent" style="--mdc-icon-size:16px"></ha-icon>'+Math.round(H.v)+'%');
      return '<div class="pill">'+p.join('<span class="sep"></span>')+'</div>'; ]]]`;
    const br = `[[[ ${ZH}
      const ids=${JSON.stringify(o.motion || [])}.filter(e=>states[e]);
      if(!ids.length) return '';
      const st=ids.map(e=>states[e].state); const occ=ids.some(e=>/occup|presence|occupied/.test(e));
      let col='${C.off}', txt;
      if(st.every(s=>s==='unavailable'||s==='unknown')){ col='${C.fault}'; txt=${t('離線', 'líxiàn', 'Offline')}; }
      else if(st.includes('on')){ col='${C.on}'; txt=occ?${t('有人', 'yǒurén', 'Occupied')}:${t('有動靜', 'yǒu dòngjìng', 'Motion')}; }
      else { txt=${t('沒人', 'méirén', 'Clear')}; }
      return '<div class="pill"><span class="dot" style="background:'+col+'"></span><ha-icon icon="mdi:motion-sensor" style="--mdc-icon-size:16px"></ha-icon>'+txt+'</div>'; ]]]`;
    const pill = ['display:flex', 'align-items:center', 'gap:6px'];
    return fix({
      type: 'custom:button-card', show_name: false, show_icon: false, show_state: false, aspect_ratio: (o.ratio || '4 / 3').replace(/\s/g, ''),
      tap_action: o.tap_action || { action: 'none' }, hold_action: { action: 'none' },
      grid_options: o.grid_options || { columns: 'full', rows: 'auto' },
      styles: {
        card: ['padding:0', 'overflow:hidden', `background:url("${o.image}") center / cover no-repeat`,
               'border-radius:var(--ha-card-border-radius,16px)'],
        grid: ['grid-template-areas:"tr" "." "br"', 'grid-template-columns:1fr', 'grid-template-rows:auto 1fr auto', 'height:100%'],
        custom_fields: { tr: ['justify-self:end', 'align-self:start', 'margin:10px 10px 0 0'].concat(pill),
                         br: ['justify-self:end', 'align-self:end', 'margin:0 10px 10px 0'].concat(pill) },
      },
      extra_styles: `.pill{display:flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;background:rgba(8,14,26,.66);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);color:#fff;font-size:13px;line-height:1.2;white-space:nowrap}.pill .sep{width:1px;height:12px;background:rgba(255,255,255,.35)}.pill .dot{width:8px;height:8px;border-radius:50%}`,
      custom_fields: { tr, br },
    });
  }

  /* TV block: same power placement and YouTube / Netflix / Prime row for every TV.
   * apps: {youtube:{action,data}|null, netflix:..., prime:...}; null gives a labelled disabled slot. */
  function tvBlock(o) {
    const e = o.entity;
    const name = `[[[ ${ZH} return ${t(o.tr, o.py, o.en)}; ]]]`;
    const stateTxt = `[[[ ${ZH} const s=entity?entity.state:'unavailable';
      if(s==='unavailable'||s==='unknown') return ${t('離線', 'líxiàn', 'Offline')};
      if(s==='off') return ${t('關', 'guān', 'Off')};
      if(s==='standby') return ${t('待機', 'dàijī', 'Standby')};
      const src=entity.attributes.source||entity.attributes.app_name; return ${t('開', 'kāi', 'On')}+(src?' · '+src:''); ]]]`;
    const dotCol = `[[[ const s=entity?entity.state:'unavailable'; return s==='unavailable'||s==='unknown'?'${C.fault}':s==='off'?'${C.off}':s==='standby'?'${C.standby}':'${C.on}'; ]]]`;
    const cardBase = ['background:var(--ha-card-background,var(--card-background-color))', 'border-radius:var(--ha-card-border-radius,16px)', 'border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color))'];
    const power = {
      type: 'custom:button-card', entity: e, icon: 'mdi:power', show_name: true, show_state: false,
      name: `[[[ ${ZH} const s=entity?entity.state:''; if(s==='unavailable'||s==='unknown') return ${t('離線', 'líxiàn', 'Offline')}; return s==='off'?${t('開機', 'kāijī', 'Turn on')}:${t('關機', 'guānjī', 'Turn off')}; ]]]`,
      tap_action: { action: 'perform-action', perform_action: `[[[ return entity&&entity.state==='off'?'media_player.turn_on':'media_player.turn_off'; ]]]`, target: { entity_id: e } },
      hold_action: { action: 'none' },
      styles: { card: ['padding:6px 12px', 'border-radius:999px', 'min-height:44px', 'box-sizing:border-box',
                       { background: `[[[ const s=entity?entity.state:''; return s==='off'?'rgba(67,160,71,.16)':(s==='unavailable'||s==='unknown')?'rgba(229,57,53,.12)':'rgba(255,255,255,.06)'; ]]]` },
                       { 'pointer-events': `[[[ const s=entity?entity.state:''; return (s==='unavailable'||s==='unknown')?'none':'auto'; ]]]` }],
                grid: ['grid-template-areas:"i n"', 'grid-template-columns:auto auto', 'column-gap:6px'],
                icon: ['width:18px'], name: ['font-size:13px', 'font-weight:600'] },
    };
    const header = {
      type: 'custom:button-card', entity: e, icon: o.icon || 'mdi:television', show_state: false,
      name, tap_action: { action: 'more-info' }, hold_action: { action: 'none' },
      custom_fields: { st: stateTxt, pw: { card: power } },
      styles: { card: cardBase.concat(['padding:10px 12px']),
                grid: ['grid-template-areas:"i n pw" "i st pw"', 'grid-template-columns:40px 1fr auto', 'grid-template-rows:auto auto', 'column-gap:10px'],
                icon: ['width:26px', { color: dotCol }], name: ['justify-self:start', 'font-size:15px', 'font-weight:600', 'white-space:normal', 'text-align:left'],
                custom_fields: { st: ['justify-self:start', 'font-size:12.5px', 'opacity:.75'], pw: ['align-self:center'] } },
    };
    const app = (key, label, icon) => {
      const a = (o.apps || {})[key];
      const base = { type: 'custom:button-card', icon, name: label, show_state: false, hold_action: { action: 'none' },
        styles: { card: cardBase.concat(['padding:8px 6px', 'min-height:44px']), grid: ['grid-template-areas:"i n"', 'grid-template-columns:auto auto', 'justify-content:center', 'column-gap:6px'],
                  icon: ['width:20px'], name: ['font-size:13px', 'font-weight:600'] } };
      if (!a) {
        return Object.assign(base, { tap_action: { action: 'none' },
          name: `[[[ ${ZH} return '${label}'+' · '+(zh?'不支援 bù zhīyuán · Not supported':'Not supported'); ]]]`,
          styles: Object.assign({}, base.styles, { card: base.styles.card.concat(['opacity:.4', 'pointer-events:none']), name: ['font-size:12px'] }) });
      }
      return Object.assign(base, { entity: e, tap_action: Object.assign({ action: 'perform-action', target: { entity_id: e } }, a),
        styles: Object.assign({}, base.styles, { card: base.styles.card.concat([{ opacity: `[[[ return entity&&entity.state==='on'?'1':'.62'; ]]]` }]) }) });
    };
    const ctl = (icon, action, label) => ({ type: 'custom:button-card', entity: e, icon, show_name: false, show_state: false,
      tap_action: { action: 'perform-action', perform_action: action, target: { entity_id: e } }, hold_action: { action: 'none' },
      styles: { card: cardBase.concat(['padding:8px', 'min-height:44px', { opacity: `[[[ return entity&&entity.state==='on'?'1':'.45'; ]]]` }]), icon: ['width:22px'] } });
    return fix({
      type: 'grid', columns: 1, square: false, grid_options: { columns: 'full', rows: 'auto' },
      cards: [header,
        { type: 'grid', columns: 3, square: false, cards: [app('youtube', 'YouTube', 'mdi:youtube'), app('netflix', 'Netflix', 'mdi:netflix'), app('prime', 'Prime Video', 'mdi:alpha-p-box')] },
        { type: 'grid', columns: 5, square: false, cards: [ctl('mdi:skip-previous', 'media_player.media_previous_track'), ctl('mdi:play-pause', 'media_player.media_play_pause'),
          ctl('mdi:skip-next', 'media_player.media_next_track'), ctl('mdi:volume-minus', 'media_player.volume_down'), ctl('mdi:volume-plus', 'media_player.volume_up')] }],
    });
  }

  /* Atlas TV app logic: select_source when the TV lists the app as a source, otherwise launch by app id when the TV supports it. */
  const APPS = { youtube: { names: ['YouTube'], id: '111299001912' }, netflix: { names: ['Netflix'], id: '3201907018807' },
                 prime: { names: ['Prime Video', 'Amazon Prime Video', 'Amazon Video'], id: '3201910019365' } };
  function tvApps(stateObj, allowAppLaunch) {
    const out = {}; const a = (stateObj && stateObj.attributes) || {}; const sf = a.supported_features || 0;
    const list = a.source_list || [];
    for (const k in APPS) {
      const src = list.find(s => APPS[k].names.some(n => n.toLowerCase() === String(s).toLowerCase()));
      if (src && (sf & 2048)) out[k] = { perform_action: 'media_player.select_source', data: { source: src } };
      else if (allowAppLaunch && (sf & 512)) out[k] = { perform_action: 'media_player.play_media', data: { media_content_type: 'app', media_content_id: APPS[k].id } };
      else out[k] = null;
    }
    return out;
  }

  /* Light tile: on/off lined up on the right, live brightness %, extra controls only where supported. */
  function lightTile(entity, stateObj, extra) {
    const modes = (stateObj && stateObj.attributes.supported_color_modes) || [];
    const dim = modes.some(m => m !== 'onoff');
    const tile = Object.assign({ type: 'tile', entity, features_position: 'inline', features: [{ type: 'toggle' }],
      state_content: dim ? ['state', 'brightness'] : ['state'], vertical: false,
      tap_action: { action: 'more-info' }, icon_tap_action: { action: 'more-info' }, hold_action: { action: 'more-info' } }, extra || {});
    return tile;
  }

  /* Language-aware 01 / 02 heading in Halo's markdown pattern (<ins> Chinese + pinyin, <bdi> English). */
  function heading(num, icon, tr, py, en) {
    return `<ha-icon icon="${icon}"></ha-icon> <strong>${num} / </strong><ins><sup>${py}</sup>${tr}</ins><bdi><strong>${en}</strong></bdi>`;
  }


  /* Language twins: the same card twice, one shown in English mode and one in Chinese mode.
   * Use for cards whose names cannot follow the toggle by template (tiles, markdown). */
  const ZH_ON = { condition: 'state', entity: LANG, state: 'on' };
  const EN_ON = { condition: 'state', entity: LANG, state_not: 'on' };
  function twin(card, tr, py, en, field) {
    const f = field || 'name';
    const e = JSON.parse(JSON.stringify(card)), z = JSON.parse(JSON.stringify(card));
    e[f] = en; e.visibility = [EN_ON];
    z[f] = `${tr} ${py} · ${en}`; z.visibility = [ZH_ON];
    return [e, z];
  }

  /* LED strip companion: shown only while the strip is on, with brightness, colour favourites and
   * effects. Hue MR16 spots get lightTile alone (no colour controls). */
  function ledExtra(entity, stateObj, tr, py, en) {
    const a = (stateObj && stateObj.attributes) || {};
    const colour = (a.supported_color_modes || []).some(m => ['hs', 'xy', 'rgb', 'rgbw', 'rgbww'].includes(m));
    const features = [{ type: 'light-brightness' }];
    if (colour) features.push({ type: 'light-color-favorites' });
    if ((a.effect_list || []).length) features.push({ type: 'light-effect' });
    const base = { type: 'tile', entity, icon: 'mdi:palette', hide_state: true, features_position: 'bottom', features,
      tap_action: { action: 'more-info' }, icon_tap_action: { action: 'more-info' },
      grid_options: { columns: 'full' } };
    return twin(base, tr || '顏色與效果', py || 'yánsè yǔ xiàoguǒ', en || 'Colour & effects')
      .map(c => Object.assign(c, { visibility: c.visibility.concat([{ condition: 'state', entity, state: 'on' }]) }));
  }

  /* Details group: a subheading and read-only or settings tiles, kept under "03 / Details". */
  function detailsGroup(title, items) {
    const [tr, py, en] = title;
    const head = twin({ type: 'markdown', text_only: true }, tr, py, en, 'content')
      .map(c => Object.assign(c, { content: `**${c.content}**` }));
    const tiles = [];
    items.forEach(it => tiles.push(...twin({ type: 'tile', entity: it.entity, tap_action: { action: 'more-info' } }, it.tr, it.py, it.en)));
    return head.concat(tiles);
  }

  root.HaloStd = { LANG, artCard, tvBlock, tvApps, lightTile, heading, twin, ledExtra, detailsGroup, APPS };
})(typeof window !== 'undefined' ? window : globalThis);
