/*
 * Complex Climate Card for Home Assistant
 * Heat pumps and air conditioners: target temperature, HVAC mode buttons and
 * fan / swing / preset dropdowns. One entity or several (separated by a divider).
 * Single file, no build step, no dependencies.
 */
const CARD_VERSION = '1.0.0';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = (s) => String(s).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const num = (v) => (v === null || v === undefined || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

const MODE_ORDER = ['off', 'heat', 'cool', 'heat_cool', 'auto', 'fan_only', 'dry'];
const MODE_ICON = { off: 'mdi:power', heat: 'mdi:fire', cool: 'mdi:snowflake', heat_cool: 'mdi:sun-snowflake-variant', auto: 'mdi:thermostat-auto', fan_only: 'mdi:fan', dry: 'mdi:water-percent' };
const OPTION_KEYS = ['hvac_modes', 'show_modes', 'show_extras', 'show_fan', 'show_swing', 'show_preset'];
const EXTRAS = [
  ['fan', 'Fan', 'fan_modes', 'fan_mode', 'set_fan_mode'],
  ['swing', 'Swing', 'swing_modes', 'swing_mode', 'set_swing_mode'],
  ['preset', 'Preset', 'preset_modes', 'preset_mode', 'set_preset_mode'],
];

const STYLE = `
:host{display:block}
ha-card{overflow:hidden;container-type:inline-size;background:var(--ha-card-background,var(--card-background-color,transparent))}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.title{padding:12px 14px 0;font-size:16px;font-weight:700;color:var(--primary-text-color)}
.dev{--c:var(--success-color,#2e9e5b);--t:var(--primary-color,#03a9f4)}
.dev.heat{--c:var(--state-climate-heat-color,#ff8c00)}
.dev.cool{--c:var(--state-climate-cool-color,#2b9af9)}
.dev.dry{--c:var(--state-climate-dry-color,#e6a700)}
.dev.fan{--c:var(--state-climate-fan_only-color,#7e57c2)}
.dev.off,.dev.na{--c:var(--disabled-text-color,#9a9da6)}
.bright .dev{--c:#22c55e;--t:#03a9f4}
.bright .dev.heat{--c:#ff8a3d}
.bright .dev.cool{--c:#38bdf8}
.bright .dev.dry{--c:#2dd4bf}
.bright .dev.fan{--c:#a78bfa}
.bright .dev.off,.bright .dev.na{--c:#9a9da6}
.dev+.dev{border-top:1px solid var(--divider-color)}
.main{display:grid;grid-template-columns:40px minmax(0,1fr) auto;grid-template-areas:"bd name adj" "bd pill adj";column-gap:10px;row-gap:3px;align-items:center;padding:9px 12px}
.bd{grid-area:bd;width:40px;height:40px;border-radius:50%;background:var(--c);display:grid;place-items:center;margin-top:1px;transition:background .3s}
.bd ha-icon{--mdc-icon-size:22px;color:#111;display:inline-flex}
.heat .bd ha-icon{animation:glow 1.6s ease-in-out infinite}
.fan .bd ha-icon{animation:rot 1.4s linear infinite}
@keyframes glow{50%{transform:scale(1.15)}}
@keyframes rot{to{transform:rotate(360deg)}}
.name{grid-area:name;align-self:end;font-size:16px;font-weight:700;line-height:1;color:var(--primary-text-color);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pill{grid-area:pill;justify-self:start;align-self:start;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 11px;border-radius:999px;font-size:12px;line-height:1.4;background:color-mix(in srgb,var(--c) 20%,transparent);color:var(--c);transition:background .3s}
.bright .pill{background:var(--c);color:#111;font-weight:600}
.adj{grid-area:adj;align-self:center;display:flex;align-items:stretch;gap:4px}
.stp{width:30px;height:30px;border-radius:50%;background:var(--secondary-background-color,rgba(127,127,127,.15));color:var(--primary-text-color);display:grid;place-items:center}
.stp ha-icon{--mdc-icon-size:14px;color:inherit;display:inline-flex}
.stp:disabled{opacity:.35;cursor:default}
.tgt{width:56px;height:30px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:14px;line-height:1.2;background:color-mix(in srgb,var(--t) 20%,transparent);color:var(--t);white-space:nowrap;overflow:hidden}
.bright .tgt{background:var(--t);color:#111;font-weight:600}
.dev.off .tgt,.dev.na .tgt{background:var(--secondary-background-color,rgba(127,127,127,.15));color:var(--secondary-text-color);font-weight:400}
.dev.na .adj{opacity:.35}
.modes{display:flex;gap:6px;padding:0 12px 10px}
.mb{--m:#9a9da6;flex:1;min-width:0;height:34px;border-radius:12px;background:var(--secondary-background-color,rgba(127,127,127,.15));color:var(--secondary-text-color);display:grid;place-items:center}
.mb ha-icon{--mdc-icon-size:20px;color:inherit;display:inline-flex}
.mb.heat{--m:var(--state-climate-heat-color,#ff8c00)}
.mb.cool{--m:var(--state-climate-cool-color,#2b9af9)}
.mb.dry{--m:var(--state-climate-dry-color,#e6a700)}
.mb.fan_only{--m:var(--state-climate-fan_only-color,#7e57c2)}
.mb.auto,.mb.heat_cool{--m:var(--success-color,#2e9e5b)}
.bright .mb.heat{--m:#ff8a3d}.bright .mb.cool{--m:#38bdf8}.bright .mb.dry{--m:#2dd4bf}.bright .mb.fan_only{--m:#a78bfa}.bright .mb.auto,.bright .mb.heat_cool{--m:#22c55e}
.mb.act{background:color-mix(in srgb,var(--m) 22%,transparent);color:var(--m)}
.bright .mb.act{background:var(--m);color:#111}
.xtra{display:flex;gap:8px;padding:0 12px 12px}
.sel{flex:1;min-width:0;background:var(--secondary-background-color,rgba(127,127,127,.15));border-radius:12px;padding:6px 10px;display:block}
.sel small{display:block;color:var(--secondary-text-color);font-size:10px;text-transform:uppercase;letter-spacing:.04em}
.sel select{width:100%;background:none;border:0;color:var(--primary-text-color);font:inherit;font-weight:500;padding:0;appearance:none;-webkit-appearance:none;cursor:pointer;outline:none}
.sel select option{background:var(--card-background-color,#fff);color:var(--primary-text-color)}
.empty{padding:16px;color:var(--secondary-text-color);text-align:center}
@container (max-width:410px){
 .main{grid-template-columns:36px minmax(0,1fr) auto;column-gap:8px;padding:9px 10px}
 .bd{width:36px;height:36px}.bd ha-icon{--mdc-icon-size:20px}
 .adj{gap:3px}.stp{width:28px;height:28px}.tgt{width:50px;height:28px;font-size:13px}
}
`;

function describe(st, a0) {
  const a = st.attributes || {};
  const mode = st.state;
  if (['unavailable', 'unknown'].includes(mode)) {
    return { tone: 'na', icon: 'mdi:help-circle-outline', pill: cap(mode), on: false, na: true };
  }
  const cur = num(a.current_temperature);
  const target = a0 !== undefined ? a0 : num(a.temperature);
  const action = a.hvac_action;
  let tone;
  let label;
  if (mode === 'off') { tone = 'off'; label = 'Off'; }
  else if (action === 'heating' || action === 'preheating') { tone = 'heat'; label = cap(action); }
  else if (action === 'cooling') { tone = 'cool'; label = 'Cooling'; }
  else if (action === 'drying') { tone = 'dry'; label = 'Drying'; }
  else if (action === 'fan') { tone = 'fan'; label = 'Fan'; }
  else if (action === 'idle' || action === 'off') { tone = 'ok'; label = 'Idle'; }
  else if (action) { tone = 'ok'; label = cap(action); }
  else if (mode === 'heat') { const h = cur !== null && target !== null && cur < target; tone = h ? 'heat' : 'ok'; label = h ? 'Heating' : 'Idle'; }
  else if (mode === 'cool') { const h = cur !== null && target !== null && cur > target; tone = h ? 'cool' : 'ok'; label = h ? 'Cooling' : 'Idle'; }
  else if (mode === 'dry') { tone = 'dry'; label = 'Drying'; }
  else if (mode === 'fan_only') { tone = 'fan'; label = 'Fan only'; }
  else { tone = 'ok'; label = cap(mode); }
  const icon = mode === 'off' ? 'mdi:power'
    : tone === 'heat' ? 'mdi:fire'
      : tone === 'cool' ? 'mdi:snowflake'
        : MODE_ICON[mode] || 'mdi:thermostat';
  return { tone, icon, pill: label + (cur !== null ? ` · ${cur.toFixed(1)}°` : ''), on: mode !== 'off', na: false, target };
}

class ComplexClimateCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._pending = {};
    this._timers = {};
    this._last = {};
    this._dirty = false;
    this.shadowRoot.addEventListener('click', (e) => this._onClick(e));
    this.shadowRoot.addEventListener('change', (e) => this._onChange(e));
    this.shadowRoot.addEventListener('focusout', () => setTimeout(() => this._flush(), 150));
  }

  static getStubConfig(_hass, entities) {
    return { entities: [{ entity: (entities || []).find((e) => e.startsWith('climate.')) || '' }] };
  }

  static getConfigForm() {
    const bool = (name, label) => [name, { label, selector: { boolean: {} } }];
    return {
      schema: [
        { name: 'title', selector: { text: {} } },
        { name: 'pill_style', selector: { select: { mode: 'dropdown', options: [{ value: 'bright', label: 'Bright' }, { value: 'soft', label: 'Soft' }] } } },
        {
          name: 'entities',
          selector: {
            object: {
              multiple: true,
              label_field: 'name',
              fields: Object.fromEntries([
                ['entity', { label: 'Entity', required: true, selector: { entity: { domain: 'climate' } } }],
                ['name', { label: 'Name', selector: { text: {} } }],
                ['hvac_modes', { label: 'HVAC modes to show (in order)', selector: { select: { multiple: true, mode: 'list', options: MODE_ORDER.map((m) => ({ value: m, label: cap(m) })) } } }],
                bool('show_modes', 'Show mode buttons'),
                bool('show_fan', 'Show fan dropdown'),
                bool('show_swing', 'Show swing dropdown'),
                bool('show_preset', 'Show preset dropdown'),
              ]),
            },
          },
        },
      ],
      computeLabel: (s) => cap(s.name),
    };
  }

  setConfig(config) {
    if (!config) throw new Error('Invalid configuration');
    let list = config.entities;
    if (!list && config.entity) list = [{ entity: config.entity, name: config.name }];
    if (!Array.isArray(list) || !list.length) throw new Error('Specify "entity" or at least one entry under "entities".');
    const entities = list.map((e, i) => {
      const o = typeof e === 'string' ? { entity: e } : e;
      if (!o || !o.entity) throw new Error(`entities[${i}] needs an "entity".`);
      return o;
    });
    this._config = { pill_style: 'bright', ...config, entities };
    this._render();
  }

  getCardSize() { return this._config ? this._config.entities.length * 3 + (this._config.title ? 1 : 0) : 1; }

  _opt(e, key) { return e[key] ?? this._config[key]; }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    let changed = !old;
    this._config.entities.forEach((e) => {
      const id = e.entity;
      if (old && old.states[id] === hass.states[id]) return;
      changed = true;
      const p = this._pending[id];
      const st = hass.states[id];
      if (p !== undefined && st) {
        const t = num(st.attributes.temperature);
        if (t !== null && Math.abs(t - p) < 0.01) delete this._pending[id];
      }
    });
    if (changed) this._render();
  }

  _call(service, data) { this._hass.callService('climate', service, data); }

  _onClick(e) {
    const b = e.target.closest('button[data-a]');
    if (!b || !this._hass) return;
    const id = this._config.entities[Number(b.dataset.i)].entity;
    const st = this._hass.states[id];
    if (!st) return;
    const a = st.attributes || {};
    const act = b.dataset.a;
    if (act === 'mode') { this._setMode(id, st, b.dataset.m); return; }
    if (act === 'pw') {
      if (st.state === 'off') {
        const last = this._last[id];
        if (last && (a.hvac_modes || []).includes(last)) this._call('set_hvac_mode', { entity_id: id, hvac_mode: last });
        else this._call('turn_on', { entity_id: id });
      } else { this._last[id] = st.state; this._call('turn_off', { entity_id: id }); }
      return;
    }
    // target temperature - / +
    const step = num(a.target_temp_step) || (this._hass.config?.unit_system?.temperature === '°F' ? 1 : 0.5);
    const base = this._pending[id] !== undefined ? this._pending[id] : num(a.temperature);
    if (base === null) return;
    const min = num(a.min_temp) ?? 7;
    const max = num(a.max_temp) ?? 35;
    const next = Math.round(Math.min(max, Math.max(min, base + (act === 'up' ? step : -step))) * 100) / 100;
    this._pending[id] = next;
    this._render();
    clearTimeout(this._timers[id]);
    this._timers[id] = setTimeout(() => {
      this._call('set_temperature', { entity_id: id, temperature: next });
      this._timers[id] = setTimeout(() => { delete this._pending[id]; this._render(); }, 8000);
    }, 600);
  }

  _setMode(id, st, mode) {
    if (st.state !== 'off' && mode !== 'off') this._last[id] = mode;
    if (mode === 'off') this._last[id] = st.state !== 'off' ? st.state : this._last[id];
    this._call('set_hvac_mode', { entity_id: id, hvac_mode: mode });
  }

  _onChange(e) {
    const sel = e.target.closest('select');
    if (!sel || !this._hass) return;
    const id = this._config.entities[Number(sel.dataset.i)].entity;
    const ex = EXTRAS.find((x) => x[0] === sel.dataset.k);
    this._call(ex[4], { entity_id: id, [ex[3]]: sel.value });
  }

  _flush() {
    if (this._dirty && this.shadowRoot.activeElement?.tagName !== 'SELECT') { this._dirty = false; this._render(); }
  }

  _modes(e, a) {
    if (this._opt(e, 'show_modes') === false) return [];
    const have = a.hvac_modes || [];
    const wanted = this._opt(e, 'hvac_modes');
    if (Array.isArray(wanted) && wanted.length) return wanted.filter((m) => have.includes(m));
    const rank = (m) => (MODE_ORDER.includes(m) ? MODE_ORDER.indexOf(m) : 99);
    return [...have].sort((x, y) => rank(x) - rank(y));
  }

  _render() {
    const c = this._config;
    if (!c || !this._hass) return;
    if (this.shadowRoot.activeElement?.tagName === 'SELECT') { this._dirty = true; return; }
    const rows = c.entities.map((e, i) => {
      const st = this._hass.states[e.entity];
      if (!st) return `<div class="dev na"><div class="empty">${esc(e.entity)} not found</div></div>`;
      const a = st.attributes || {};
      const d = describe(st, this._pending[e.entity]);
      const name = e.name || a.friendly_name || e.entity;
      const step = num(a.target_temp_step) || 0.5;
      const t = d.target;
      const tgt = d.on && t !== null && t !== undefined ? `${t.toFixed(step < 1 ? 1 : 0)}°` : '—';
      const can = d.on && t !== null && t !== undefined;
      const modes = this._modes(e, a).map((m) => `<button class="mb ${esc(m)} ${st.state === m ? 'act' : ''}" data-i="${i}" data-a="mode" data-m="${esc(m)}" title="${esc(cap(m))}"><ha-icon icon="${MODE_ICON[m] || 'mdi:thermostat'}"></ha-icon></button>`).join('');
      let extras = '';
      if (this._opt(e, 'show_extras') !== false) {
        extras = EXTRAS.filter(([k, , listKey]) => this._opt(e, `show_${k}`) !== false && Array.isArray(a[listKey]) && a[listKey].length)
          .map(([k, label, listKey, valKey]) => `<label class="sel"><small>${label}</small><select data-i="${i}" data-k="${k}">${a[listKey].map((o) => `<option value="${esc(o)}" ${a[valKey] === o ? 'selected' : ''}>${esc(cap(o))}</option>`).join('')}</select></label>`).join('');
      }
      return `<div class="dev ${d.tone === 'ok' ? '' : d.tone}"><div class="main">
        <button class="bd" data-i="${i}" data-a="pw" title="Turn ${d.on ? 'off' : 'on'}"><ha-icon icon="${d.icon}"></ha-icon></button>
        <div class="name">${esc(name)}</div><div class="pill">${esc(d.pill)}</div>
        <div class="adj"><button class="stp" data-i="${i}" data-a="dn" title="Lower" ${can ? '' : 'disabled'}><ha-icon icon="mdi:minus"></ha-icon></button><div class="tgt">${tgt}</div><button class="stp" data-i="${i}" data-a="up" title="Raise" ${can ? '' : 'disabled'}><ha-icon icon="mdi:plus"></ha-icon></button></div>
      </div>${modes ? `<div class="modes">${modes}</div>` : ''}${extras ? `<div class="xtra">${extras}</div>` : ''}</div>`;
    });
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="${c.pill_style === 'soft' ? '' : 'bright'}">${c.title ? `<div class="title">${esc(c.title)}</div>` : ''}${rows.join('')}</ha-card>`;
  }
}

if (!customElements.get('complex-climate-card')) customElements.define('complex-climate-card', ComplexClimateCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'complex-climate-card',
  name: 'Complex Climate Card',
  description: 'Climate devices with target temperature, HVAC mode buttons and fan/swing/preset dropdowns.',
  preview: true,
});

console.info(`%c COMPLEX-CLIMATE-CARD %c ${CARD_VERSION}`, 'color:white;background:blue;font-weight:700', 'color:blue;background:white;font-weight:700');
