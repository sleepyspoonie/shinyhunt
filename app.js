/* shinyhunt — static app. Data saves in this browser and can sync to a branch of a GitHub repo. */
(() => {
'use strict';

/* ---------- sprites ---------- */
const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const spr = (e, shiny = true) => SPR + (shiny ? 'shiny/' : '') + e.sp;
const art = (e, shiny = true) => e.h ? SPR + 'other/home/' + (shiny ? 'shiny/' : '') + e.h : spr(e, shiny);

/* ---------- games and methods ---------- */
// rolls = extra shiny rolls added; fixed = flat odds (1 in N) that replace the roll math
const M = {
  charm2: { id: 'charm', type: 'toggle', label: 'Shiny Charm', rolls: 2, kind: 'any' },
  charm3: { id: 'charm', type: 'toggle', label: 'Shiny Charm', rolls: 3, kind: 'any' },
  charmBD: { id: 'charm', type: 'toggle', label: 'Shiny Charm', rolls: 2, kind: 'egg', requires: 'masuda', note: 'Only boosts eggs in this game' },
  masuda4: { id: 'masuda', type: 'toggle', label: 'Masuda method', rolls: 4, kind: 'egg', note: 'Eggs from parents of different languages' },
  masuda5: { id: 'masuda', type: 'toggle', label: 'Masuda method', rolls: 5, kind: 'egg', note: 'Eggs from parents of different languages' },
  breed2: { id: 'breed', type: 'toggle', label: 'Breeding with a shiny parent', fixed: 64, kind: 'egg' },
  radar4: { id: 'radar', type: 'toggle', label: 'Poké Radar chain 40+', fixed: 200, kind: 'wild' },
  radar6: { id: 'radar', type: 'toggle', label: 'Poké Radar chain 40+', fixed: 100, kind: 'wild' },
  radarBD: { id: 'radar', type: 'toggle', label: 'Poké Radar chain 40+', fixed: 99, kind: 'wild' },
  fishing: { id: 'fishing', type: 'select', label: 'Chain fishing', kind: 'wild', options: [['None', 0], ['5', 10], ['10', 20], ['15', 30], ['20+', 40]] },
  safari: { id: 'safari', type: 'toggle', label: 'Friend Safari', rolls: 4, kind: 'wild' },
  sos: { id: 'sos', type: 'select', label: 'SOS chain', kind: 'wild', options: [['0–10', 0], ['11–20', 4], ['21–30', 8], ['31+', 12]] },
  lure: { id: 'lure', type: 'toggle', label: 'Lure active', rolls: 1, kind: 'wild' },
  combo: { id: 'combo', type: 'select', label: 'Catch combo', kind: 'wild', options: [['0–10', 0], ['11–20', 3], ['21–30', 7], ['31+', 11]] },
  ko: { id: 'ko', type: 'select', label: 'Number battled (Pokédex)', kind: 'wild', options: [['0–49', 0], ['50+', 1], ['100+', 2], ['200+', 3], ['300+', 4], ['500+', 5]] },
  dyna: { id: 'dyna', type: 'toggle', label: 'Dynamax Adventure', fixed: 300, fixedCharm: 100, kind: 'wild' },
  plaResearch: { id: 'research', type: 'select', label: 'Research level', kind: 'wild', options: [['Below 10', 0], ['Level 10', 1], ['Perfect', 3]] },
  plaOutbreak: { id: 'outbreak', type: 'select', label: 'Outbreak', kind: 'wild', options: [['None', 0], ['Mass outbreak', 25], ['Massive mass outbreak', 12]] },
  svOutbreak: { id: 'outbreak', type: 'select', label: 'Outbreak cleared', kind: 'wild', options: [['0–29', 0], ['30–59', 1], ['60+', 2]] },
  sparkle: { id: 'sparkle', type: 'select', label: 'Sparkling Power', kind: 'wild', options: [['Off', 0], ['Lv 1', 1], ['Lv 2', 2], ['Lv 3', 3]] },
  sparkleZA: { id: 'sparkle', type: 'select', label: 'Sparkling Power', kind: 'wild', note: 'Mega Dimension DLC, hyperspace only', options: [['Off', 0], ['Lv 1', 1], ['Lv 2', 2], ['Lv 3', 3]] },
};
const G = (id, name, gen, base, methods, alias = [], tip = '') => ({ id, name, gen, base, methods, alias, tip });
const GAMES = [
  G('gold', 'Gold', 2, 8192, [M.breed2], ['g', 'gsc', 'gs']),
  G('silver', 'Silver', 2, 8192, [M.breed2]),
  G('crystal', 'Crystal', 2, 8192, [M.breed2], ['c']),
  G('ruby', 'Ruby', 3, 8192, [], ['rs', 'rse']),
  G('sapphire', 'Sapphire', 3, 8192, []),
  G('emerald', 'Emerald', 3, 8192, [], ['e']),
  G('firered', 'FireRed', 3, 8192, [], ['fr', 'frlg']),
  G('leafgreen', 'LeafGreen', 3, 8192, [], ['lg']),
  G('diamond', 'Diamond', 4, 8192, [M.masuda4, M.radar4], ['dp', 'dppt']),
  G('pearl', 'Pearl', 4, 8192, [M.masuda4, M.radar4]),
  G('platinum', 'Platinum', 4, 8192, [M.masuda4, M.radar4], ['pt', 'plat']),
  G('heartgold', 'HeartGold', 4, 8192, [M.masuda4], ['hg', 'hgss']),
  G('soulsilver', 'SoulSilver', 4, 8192, [M.masuda4], ['ss']),
  G('black', 'Black', 5, 8192, [M.masuda5], ['bw']),
  G('white', 'White', 5, 8192, [M.masuda5]),
  G('black2', 'Black 2', 5, 8192, [M.charm2, M.masuda5], ['b2', 'b2w2', 'bw2']),
  G('white2', 'White 2', 5, 8192, [M.charm2, M.masuda5], ['w2']),
  G('x', 'X', 6, 4096, [M.charm2, M.masuda5, M.fishing, M.safari, M.radar6], ['xy']),
  G('y', 'Y', 6, 4096, [M.charm2, M.masuda5, M.fishing, M.safari, M.radar6]),
  G('omegaruby', 'Omega Ruby', 6, 4096, [M.charm2, M.masuda5, M.fishing], ['or', 'oras'], 'DexNav odds change with search level, so use custom odds for DexNav hunts.'),
  G('alphasapphire', 'Alpha Sapphire', 6, 4096, [M.charm2, M.masuda5, M.fishing], ['as'], 'DexNav odds change with search level, so use custom odds for DexNav hunts.'),
  G('sun', 'Sun', 7, 4096, [M.charm2, M.masuda5, M.sos], ['sm']),
  G('moon', 'Moon', 7, 4096, [M.charm2, M.masuda5, M.sos]),
  G('ultrasun', 'Ultra Sun', 7, 4096, [M.charm2, M.masuda5, M.sos], ['us', 'usum']),
  G('ultramoon', 'Ultra Moon', 7, 4096, [M.charm2, M.masuda5, M.sos], ['um']),
  G('lgp', "Let's Go, Pikachu!", 7, 4096, [M.charm2, M.lure, M.combo], ['letsgopikachu', 'lgpe', 'letsgo']),
  G('lge', "Let's Go, Eevee!", 7, 4096, [M.charm2, M.lure, M.combo], ['letsgoeevee']),
  G('sword', 'Sword', 8, 4096, [M.charm2, M.masuda5, M.ko, M.dyna], ['swsh']),
  G('shield', 'Shield', 8, 4096, [M.charm2, M.masuda5, M.ko, M.dyna]),
  G('bd', 'Brilliant Diamond', 8, 4096, [M.charmBD, M.masuda5, M.radarBD], ['bdsp']),
  G('sp', 'Shining Pearl', 8, 4096, [M.charmBD, M.masuda5, M.radarBD]),
  G('pla', 'Legends: Arceus', 8, 4096, [M.charm3, M.plaResearch, M.plaOutbreak], ['la', 'arceus', 'legendsarceus', 'pokemonlegendsarceus']),
  G('scarlet', 'Scarlet', 9, 4096, [M.charm2, M.masuda5, M.svOutbreak, M.sparkle], ['sv']),
  G('violet', 'Violet', 9, 4096, [M.charm2, M.masuda5, M.svOutbreak, M.sparkle]),
  G('za', 'Legends: Z-A', 9, 4096, [M.charm3, M.sparkleZA], ['lza', 'legendsza', 'pokemonlegendsza']),
];
const GAME = Object.fromEntries(GAMES.map(g => [g.id, g]));

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(n).toLocaleString('en-US');
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/♀/g, 'female').replace(/♂/g, 'male').replace(/[^a-z0-9]/g, '');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const num = n => '#' + String(n).padStart(4, '0');
const dur = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}h ${m}m` : `${m}m ${s % 60}s`; };
const icon = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const CHEV = icon('<path d="M15 18l-6-6 6-6"/>');

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200);
}
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.classList.add('broken'); }, true);

/* ---------- odds ---------- */
function odds(h) {
  const g = GAME[h.game];
  if (h.custom > 0) return { p: 1 / h.custom, rolls: null, fixed: true };
  let rolls = 1, fixed = 0;
  const m = h.m || {};
  for (const d of g.methods) {
    const v = m[d.id]; if (!v) continue;
    if (d.requires && !m[d.requires]) continue;
    if (d.type === 'toggle') {
      if (d.fixed) fixed = (m.charm && d.fixedCharm) ? d.fixedCharm : d.fixed;
      else rolls += d.rolls;
    } else { const o = d.options[v]; if (o) rolls += o[1]; }
  }
  if (fixed) return { p: 1 / fixed, rolls: null, fixed: true };
  return { p: 1 - Math.pow(1 - 1 / g.base, rolls), rolls };
}
function chance(p, n) {
  const pct = 1 - Math.pow(1 - p, n);
  const to90 = Math.ceil(Math.log(0.1) / Math.log(1 - p));
  return { pct, to90, left: Math.max(0, to90 - n), times: n * p };
}
const oddsText = p => '1 in ' + fmt(1 / p);
function methodChips(h) {
  const g = GAME[h.game], m = h.m || {}, out = [];
  if (h.custom > 0) return ['Custom odds 1 in ' + fmt(h.custom)];
  for (const d of g.methods) {
    const v = m[d.id]; if (!v) continue;
    if (d.requires && !m[d.requires]) continue;
    if (d.type === 'toggle') out.push(d.label + (d.fixed ? '' : ` +${d.rolls}`));
    else { const o = d.options[v]; if (o) out.push(`${d.label} ${o[0]}` + (o[1] ? ` +${o[1]}` : '')); }
  }
  return out;
}

/* ---------- storage ---------- */
const KEY = 'shinyhunt.v1';
let S;
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || typeof S !== 'object') S = {};
  S.v = 1; S.hunts = S.hunts || []; S.shinies = S.shinies || []; S.deleted = S.deleted || {};
  S.settings = Object.assign({ forms: false, skipOld: false, lastGame: 'scarlet' }, S.settings || {});
  S.ui = Object.assign({ filter: 'all', gen: 0, q: '' }, S.ui || {});
}
let saveOk = true;
// Each hunt/shiny/settings gets a `u` (last changed) time so devices can merge.
const SNAP = new Map();
const snapOf = x => { const { u, ...r } = x; return JSON.stringify(r); };
function resnap() {
  SNAP.clear();
  for (const x of [...S.hunts, ...S.shinies]) SNAP.set(x.id, snapOf(x));
  SNAP.set('#settings', snapOf(S.settings));
}
function stamp() {
  const now = Date.now();
  for (const x of [...S.hunts, ...S.shinies]) {
    const j = snapOf(x);
    if (SNAP.get(x.id) !== j) { if (SNAP.has(x.id) || !x.u) x.u = now; SNAP.set(x.id, j); }
  }
  const sj = snapOf(S.settings);
  if (SNAP.get('#settings') !== sj) { S.settings.u = now; SNAP.set('#settings', sj); }
}
const tomb = id => { S.deleted[id] = Date.now(); };
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; }
  catch (e) { if (saveOk) toast('Could not save in this browser'); saveOk = false; }
}
function save() { stamp(); persist(); Sync.schedule(); }

/* ---------- GitHub sync ---------- */
const SKEY = 'shinyhunt.sync';
const FILE = 'shinyhunt.json';
const BRANCH = 'data';
const guessRepo = () => { const m = location.hostname.match(/^([\w-]+)\.github\.io$/i); const seg = location.pathname.split('/').filter(Boolean)[0]; return m ? m[1] + '/' + (seg || m[1] + '.github.io') : ''; };
const b64e = str => { const b = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
const b64d = str => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/\s/g, '')), c => c.charCodeAt(0)));
const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 10 ? 'just now' : s < 60 ? s + 's ago' : s < 3600 ? Math.floor(s / 60) + 'm ago' : Math.floor(s / 3600) + 'h ago'; };
class SyncError extends Error { }
const Sync = {
  cfg: null, sha: null, t: null, busy: false, again: false, last: 0, err: '', ready: false, branchOk: false,
  load() { try { this.cfg = JSON.parse(localStorage.getItem(SKEY)); } catch (e) { this.cfg = null; } },
  store() { try { this.cfg ? localStorage.setItem(SKEY, JSON.stringify(this.cfg)) : localStorage.removeItem(SKEY); } catch (e) { } },
  async api(path, opts = {}, accept = 'application/vnd.github+json') {
    let r;
    try {
      r = await fetch('https://api.github.com/repos/' + this.cfg.repo + path, Object.assign({ cache: 'no-store' }, opts, {
        headers: { Authorization: 'Bearer ' + this.cfg.token, Accept: accept, 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
      }));
    } catch (e) { throw new SyncError('Offline or GitHub unreachable — will retry'); }
    if (r.status === 401) throw new SyncError('GitHub didn’t accept the token (it may have expired)');
    return r;
  },
  async ensureBranch() {
    if (this.branchOk) return;
    const b = await this.api('/branches/' + BRANCH);
    if (b.status === 404) {
      const info = await (await this.api('')).json();
      const head = await this.api('/git/ref/heads/' + encodeURIComponent(info.default_branch || 'main'));
      if (!head.ok) throw new SyncError('Couldn’t find the repo’s main branch');
      const sha = (await head.json()).object.sha;
      const mk = await this.api('/git/refs', { method: 'POST', body: JSON.stringify({ ref: 'refs/heads/' + BRANCH, sha }) });
      if (!mk.ok && mk.status !== 422) throw new SyncError('The token can’t write to this repo — it needs Contents: Read and write');
    } else if (!b.ok) throw new SyncError('GitHub error ' + b.status);
    this.branchOk = true;
  },
  async pull() {
    await this.ensureBranch();
    const r = await this.api('/contents/' + FILE + '?ref=' + BRANCH);
    if (r.status === 404) { this.sha = null; return null; }
    if (r.status === 403) throw new SyncError('The token can’t read this repo — check its Contents permission');
    if (!r.ok) throw new SyncError('GitHub error ' + r.status);
    const j = await r.json();
    this.sha = j.sha;
    let text = j.content && j.encoding === 'base64' ? b64d(j.content) : '';
    if (!text && j.size) text = await (await this.api('/contents/' + FILE + '?ref=' + BRANCH, {}, 'application/vnd.github.raw+json')).text();
    try { return text ? JSON.parse(text) : null; } catch (e) { throw new SyncError(FILE + ' in your data repo isn’t valid JSON'); }
  },
  merge(R) {
    if (!R) return false;
    const del = Object.assign({}, S.deleted);
    for (const [id, t] of Object.entries(R.deleted || {})) if (!(del[id] >= t)) del[id] = t;
    const mix = (a, b) => {
      const m = new Map();
      for (const x of [...a, ...b]) { if (!x || !x.id) continue; const c = m.get(x.id); if (!c || (x.u || 0) > (c.u || 0)) m.set(x.id, x); }
      return [...m.values()].filter(x => !(del[x.id] >= (x.u || 0)));
    };
    const before = JSON.stringify([S.hunts, S.shinies, S.settings]);
    S.hunts = mix(S.hunts, R.hunts || []).sort((a, b) => (a.created || 0) - (b.created || 0));
    S.shinies = mix(S.shinies, R.shinies || []).sort((a, b) => (a.added || 0) - (b.added || 0));
    if (R.settings && (R.settings.u || 0) > (S.settings.u || 0)) S.settings = Object.assign({}, S.settings, R.settings);
    S.deleted = del;
    resnap();
    return JSON.stringify([S.hunts, S.shinies, S.settings]) !== before;
  },
  payload() { return { app: 'shinyhunt', v: 1, hunts: S.hunts, shinies: S.shinies, settings: S.settings, deleted: S.deleted }; },
  async run() {
    if (!this.cfg) return;
    if (this.busy) { this.again = true; return; }
    this.busy = true; clearTimeout(this.t); this.paint('Syncing…');
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const R = await this.pull();
        stamp();
        const changed = this.merge(R);
        persist();
        if (changed) refreshView();
        const mine = this.payload();
        if (R && JSON.stringify([R.hunts, R.shinies, R.settings, R.deleted]) === JSON.stringify([mine.hunts, mine.shinies, mine.settings, mine.deleted])) { this.done(); return; }
        const body = { message: 'Sync ' + new Date().toISOString(), content: b64e(JSON.stringify(Object.assign({ saved: new Date().toISOString() }, mine))), branch: BRANCH };
        if (this.sha) body.sha = this.sha;
        const r = await this.api('/contents/' + FILE, { method: 'PUT', body: JSON.stringify(body) });
        if (r.ok) { this.sha = (await r.json()).content.sha; this.done(); return; }
        if (r.status === 409 || r.status === 422) continue;
        if (r.status === 403 || r.status === 404) throw new SyncError('The token can’t write to this repo — it needs Contents: Read and write');
        throw new SyncError('GitHub error ' + r.status);
      }
      throw new SyncError('Another device kept saving at the same time — will retry');
    } catch (e) {
      this.err = e instanceof SyncError ? e.message : 'Sync failed — will retry';
      this.paint();
      clearTimeout(this.t); this.t = setTimeout(() => this.run(), 30000);
    } finally {
      this.busy = false;
      if (this.again) { this.again = false; this.schedule(); }
    }
  },
  done() { this.err = ''; this.last = Date.now(); this.paint(); },
  schedule(ms = 3000) { if (!this.cfg || !this.ready) return; clearTimeout(this.t); this.t = setTimeout(() => this.run(), ms); },
  text() { return !this.cfg ? '' : this.err ? this.err : this.busy ? 'Syncing…' : this.last ? 'Synced ' + ago(this.last) : 'Not synced yet'; },
  paint(msg) {
    const txt = msg || this.text();
    $$('[data-sync]').forEach(el => { el.textContent = txt; el.classList.toggle('bad', !!this.err && !msg); });
  },
  start() {
    this.load(); this.ready = true;
    if (this.cfg) this.run();
    document.addEventListener('visibilitychange', () => { if (!this.cfg) return; if (document.visibilityState === 'visible') this.run(); else if (this.t) this.run(); });
    window.addEventListener('online', () => this.cfg && this.run());
    window.addEventListener('focus', () => { if (this.cfg && Date.now() - this.last > 15000) this.run(); });
    setInterval(() => { if (this.cfg && document.visibilityState === 'visible' && !this.busy) this.run(); }, 120000);
    setInterval(() => this.paint(), 30000);
  },
};
function refreshView() {
  const a = document.activeElement;
  if ((a && a.matches('input,textarea,select')) || !$('#sheet').hidden) return;
  if (/^#(new|edit|log)/.test(location.hash)) return;
  route();
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }

/* ---------- dex ---------- */
let DEX = [], BY = {}, LOOK = new Map();
const owned = () => { const s = new Set(); for (const x of S.shinies) s.add(x.key); return s; };
const femaleOf = sid => DEX.find(e => e.s === sid && e.t === 2);
function visibleDex() {
  const { forms, skipOld } = S.settings;
  return DEX.filter(e => e.t === 0 || (forms && e.t === 1) || (forms && e.t === 2 && !(skipOld && e.g <= 4)));
}
/* Names for the form a species shows by default, so "Meadow Vivillon" or "Red Floette" finds the plain entry. */
const REGIONAL = ['Kanto', 'Kantonian', 'Johto', 'Johtonian', 'Hoenn', 'Sinnoh', 'Sinnohan', 'Unova', 'Unovan', 'Kalos', 'Kalosian', 'Normal', 'Regular', 'Standard', 'Default', 'Base'];
const DEFAULT_FORMS = {
  25: [], 52: [], 128: [], 172: [],
  201: ['A'], 351: ['Normal'], 386: ['Normal'], 412: ['Plant'], 413: ['Plant'], 421: ['Overcast'],
  422: ['West', 'West Sea'], 423: ['West', 'West Sea'], 479: [], 483: ['Altered'], 484: ['Altered'], 487: ['Altered'],
  492: ['Land'], 550: ['Red', 'Red Striped'], 555: ['Standard'], 585: ['Spring'], 586: ['Spring'],
  641: ['Incarnate'], 642: ['Incarnate'], 645: ['Incarnate'], 905: ['Incarnate'], 646: [], 647: ['Ordinary'], 648: ['Aria'],
  666: ['Meadow'], 669: ['Red'], 670: ['Red'], 671: ['Red'], 676: ['Natural'], 678: ['Male'],
  710: ['Average', 'Medium'], 711: ['Average', 'Medium'], 718: ['50', '50%', 'Fifty'], 720: ['Confined'],
  741: ['Baile'], 745: ['Midday'], 774: ['Red Meteor', 'Meteor'], 800: [], 801: [],
  849: ['Amped'], 854: ['Phony'], 855: ['Phony'], 869: ['Vanilla Cream', 'Vanilla Cream Strawberry', 'Vanilla Cream Strawberry Sweet', 'Strawberry Sweet'],
  875: ['Ice Face'], 877: ['Full Belly'], 888: ['Hero'], 889: ['Hero'], 892: ['Single Strike'], 893: [], 898: [],
  901: [], 925: ['Family of Four'], 931: ['Green', 'Green Plumage'], 978: ['Curly'], 982: ['Two Segment'], 999: ['Chest'],
  1012: ['Counterfeit'], 1013: ['Unremarkable'], 1017: ['Teal', 'Teal Mask'],
};
/* Words people put around a form name ("Meadow Pattern Vivillon", "Giratina (Altered Forme)") that the dex names leave out. */
const FORM_FILLER = /\b(forme?|pattern|flower|style|mode|breed|plumage|color|colou?r|size|trim|cream|sweet|core|mask|cloak|appearance|variety|zone|stripe|striped|sea)\b/ig;
function buildLookup() {
  const add = (k, e) => { if (!k) return; if (!LOOK.has(k)) LOOK.set(k, []); const a = LOOK.get(k); if (!a.includes(e)) a.push(e); };
  const formIds = new Set(DEX.filter(e => e.t === 1).map(e => e.s));
  for (const e of DEX) {
    add(norm(e.n), e); add(norm(e.k), e);
    if (e.t === 0) { add(String(e.s), e); add(String(e.s).padStart(3, '0'), e); add(String(e.s).padStart(4, '0'), e); }
    if (e.t === 0 && (formIds.has(e.s) || DEFAULT_FORMS[e.s])) {
      const names = [...(DEFAULT_FORMS[e.s] || []), ...REGIONAL];
      for (const f of names) for (const v of [f, f.replace(FORM_FILLER, '')]) { add(norm(v) + norm(e.n), e); add(norm(e.n) + norm(v), e); }
    }
    if (e.t === 2) { const b = BY[String(e.s)]; add(norm(b.n) + 'female', e); add(norm(b.n) + 'f', e); }
  }
}
function searchDex(q, limit = 30, list = DEX) {
  const n = norm(q); if (!n) return [];
  const isNum = /^\d+$/.test(n);
  const res = [];
  for (const e of list) {
    if (isNum ? String(e.s).startsWith(String(+n)) : norm(e.n).includes(n) || norm(e.k).includes(n)) res.push(e);
    if (res.length >= limit) break;
  }
  if (!isNum) res.sort((a, b) => (norm(a.n).startsWith(n) ? 0 : 1) - (norm(b.n).startsWith(n) ? 0 : 1));
  return res;
}

/* ---------- router ---------- */
let cleanup = null;
function route() {
  if (cleanup) { cleanup(); cleanup = null; }
  closeSheet();
  const parts = (location.hash.slice(1) || 'hunts').split('/').map(decodeURIComponent);
  const v = parts[0];
  const tab = ['dex'].includes(v) ? 'dex' : ['import'].includes(v) ? 'import' : 'hunts';
  $$('.tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  const view = $('#view');
  window.scrollTo(0, 0);
  if (v === 'hunt') return viewHunt(view, parts[1]);
  if (v === 'new') return viewSetup(view, null, parts[1]);
  if (v === 'edit') return viewSetup(view, parts[1]);
  if (v === 'log') return viewLog(view, parts[1], parts[2]);
  if (v === 'dex') return viewDex(view);
  if (v === 'import') return viewImport(view);
  return viewHunts(view);
}
const go = h => { if (location.hash === h) route(); else location.hash = h; };

/* ---------- Hunts (home) ---------- */
function viewHunts(view) {
  const active = S.hunts.filter(h => !h.done);
  const own = owned();
  const vis = visibleDex();
  const have = vis.filter(e => own.has(e.k)).length;
  const recent = [...S.shinies].sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.added - a.added).slice(0, 5);
  view.innerHTML = `
    <div class="brand"><img src="favicon.svg" alt="" width="28" height="28"><span class="grow">shinyhunt</span>${Sync.cfg ? `<a href="#import" class="small muted" data-sync style="font-family:Inter,sans-serif;font-weight:400;text-decoration:none">${esc(Sync.text())}</a>` : ''}</div>
    <div class="between"><h1>Hunts</h1><a class="btn gold" href="#new">${icon('<path d="M12 5v14M5 12h14"/>')}New hunt</a></div>
    <div class="stats">
      <div><b>${active.length}</b><span>active</span></div>
      <div><b>${fmt(have)}</b><span>shinies owned</span></div>
      <div><b>${fmt(vis.length - have)}</b><span>left to get</span></div>
    </div>
    <div class="label">In progress</div>
    <div class="stack">${active.length ? active.map(h => {
      const e = BY[h.key], o = odds(h), c = chance(o.p, h.count);
      return `<a class="huntcard" href="#hunt/${h.id}">
        <img src="${spr(e)}" alt="" loading="lazy">
        <div class="grow stack" style="gap:4px">
          <div class="between"><b>${esc(e.n)}</b><b style="font-family:var(--head)">${fmt(h.count)}</b></div>
          <div class="small muted">${esc(GAME[h.game].name)} · ${oddsText(o.p)}</div>
          <div class="row"><div class="bar thin grow"><i style="width:${(c.pct * 100).toFixed(1)}%"></i></div><span class="small" style="width:40px;text-align:right">${Math.floor(c.pct * 100)}%</span></div>
        </div></a>`;
    }).join('') : `<div class="empty">No hunts going. Start one with New hunt.</div>`}</div>
    <div class="label">Recently found</div>
    ${recent.length ? `<div class="list">${recent.map(x => {
      const e = BY[x.key]; if (!e) return '';
      return `<div class="row"><img src="${spr(e)}" alt="" width="36" height="36" loading="lazy" style="object-fit:contain">
        <div class="grow">${esc(e.n)}${x.game ? ` <span class="muted">· ${esc(GAME[x.game]?.name || x.game)}</span>` : ''}</div>
        <div class="small muted">${x.encounters ? fmt(x.encounters) + ' enc · ' : ''}${esc(x.date || '')}</div></div>`;
    }).join('')}</div>` : `<div class="empty">Shinies you log show up here.</div>`}
    ${S.hunts.some(h => h.done) ? `<details class="card"><summary class="muted">Finished hunts (${S.hunts.filter(h => h.done).length})</summary><div class="stack" style="margin-top:10px">${S.hunts.filter(h => h.done).slice().reverse().map(h => `<div class="between small"><span>${esc(BY[h.key]?.n)} · ${esc(GAME[h.game].name)}</span><span class="muted">${fmt(h.count)} enc</span></div>`).join('')}</div></details>` : ''}
  `;
}

/* ---------- Pokémon picker ---------- */
function picker(el, { key, onPick, label = 'Target' }) {
  let cur = key ? BY[key] : null;
  const draw = () => {
    el.innerHTML = `<label class="label" for="pk-q">${label}</label>
      <input id="pk-q" type="search" autocomplete="off" placeholder="Search by name or dex #">
      <div class="results" id="pk-r" hidden></div>
      ${cur ? `<div class="picked"><img src="${spr(cur)}" alt=""><div class="grow"><b>${esc(cur.n)}</b> <span class="muted">${num(cur.s)}</span>
        <div class="small muted">${owned().has(cur.k) ? 'Already in your Shiny Dex' : 'Not in your Shiny Dex yet'}</div></div></div>` : ''}`;
    const q = $('#pk-q', el), r = $('#pk-r', el);
    q.addEventListener('input', () => {
      const res = searchDex(q.value, 40);
      r.hidden = !res.length;
      r.innerHTML = res.map(e => `<button type="button" data-k="${esc(e.k)}"><img src="${spr(e)}" alt="" loading="lazy"><span class="grow">${esc(e.n)}</span><span class="small muted">${num(e.s)}</span></button>`).join('');
    });
    r.addEventListener('click', ev => {
      const b = ev.target.closest('button[data-k]'); if (!b) return;
      cur = BY[b.dataset.k]; draw(); onPick && onPick(cur);
    });
  };
  draw();
  return { get: () => cur };
}

/* ---------- New / edit hunt ---------- */
function viewSetup(view, editId, presetKey) {
  const edit = editId ? S.hunts.find(h => h.id === editId) : null;
  if (editId && !edit) return go('#hunts');
  const h = edit ? JSON.parse(JSON.stringify(edit)) : { key: presetKey && BY[presetKey] ? presetKey : null, game: S.settings.lastGame, m: {}, custom: 0, count: 0, step: 1 };
  if (!GAME[h.game]) h.game = 'scarlet';
  view.innerHTML = `
    <div class="top"><a class="back" href="${edit ? '#hunt/' + edit.id : '#hunts'}">Cancel</a><b>${edit ? 'Edit hunt' : 'New hunt'}</b><span class="topspacer"></span></div>
    <div class="stack" id="pk"></div>
    <label class="f"><span class="label">Game</span><select id="game">${[2, 3, 4, 5, 6, 7, 8, 9].map(gen => `<optgroup label="Gen ${gen}">${GAMES.filter(g => g.gen === gen).map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
    <div class="stack"><div class="label">Methods for this game</div><div id="methods"></div></div>
    <div class="card stack">
      <div class="between"><div><div>Count by</div><div class="small muted">Encounters added per tap</div></div><input id="step" class="stepin" type="number" min="1" max="999" inputmode="numeric"></div>
      <div class="between"><div><div>${edit ? 'Encounters' : 'Starting count'}</div><div class="small muted">${edit ? 'Fix the count by hand' : 'For hunts you already started'}</div></div><input id="count" class="stepin" style="width:96px!important" type="number" min="0" inputmode="numeric"></div>
    </div>
    <div class="card stack" style="gap:6px">
      <div class="between"><span class="muted">Your odds</span><b id="osum" style="font-family:var(--head);font-size:20px;color:var(--gold)"></b></div>
      <div class="small muted" id="osub"></div>
    </div>
    <button class="btn gold wide" id="go">${edit ? 'Save changes' : 'Start hunt'}</button>
    ${edit ? `<button class="btn danger wide" id="del">Delete hunt</button>` : ''}
  `;
  const pk = picker($('#pk'), { key: h.key, onPick: e => { h.key = e.k; } });
  $('#game').value = h.game;
  $('#step').value = h.step; $('#count').value = h.count;

  const drawMethods = () => {
    const g = GAME[h.game], m = h.m;
    const rows = g.methods.map(d => {
      const blocked = d.requires && !m[d.requires];
      if (d.type === 'toggle') {
        const sub = d.fixed ? `Odds become 1 in ${d.fixed}${d.fixedCharm ? ` (1 in ${d.fixedCharm} with Charm)` : ''}` : `+${d.rolls} rolls`;
        return `<div class="mrow"><div><div>${esc(d.label)}</div><div class="small muted">${sub}${d.note ? ' · ' + esc(d.note) : ''}</div></div>
          <button type="button" class="switch" data-t="${d.id}" aria-pressed="${!!m[d.id] && !blocked}" aria-label="${esc(d.label)}" ${h.custom > 0 ? 'disabled' : ''}></button></div>`;
      }
      const v = m[d.id] || 0;
      return `<div class="method"><div class="between"><span>${esc(d.label)}</span><span class="small muted">${d.options[v][1] ? '+' + d.options[v][1] + ' rolls' : ''}${d.note ? (d.options[v][1] ? ' · ' : '') + esc(d.note) : ''}</span></div>
        <div class="seg">${d.options.map((o, i) => `<button type="button" data-s="${d.id}" data-i="${i}" class="${i === v ? 'on' : ''}" ${h.custom > 0 ? 'disabled' : ''}>${esc(o[0])}</button>`).join('')}</div></div>`;
    });
    rows.push(`<div class="method"><div class="between"><div><div>Custom odds</div><div class="small muted">Overrides everything above. 0 = off</div></div>
      <div class="row" style="gap:6px;flex:none"><span class="muted" style="white-space:nowrap">1 in</span><input id="custom" class="stepin" style="width:96px!important" type="number" min="0" inputmode="numeric" value="${h.custom || 0}"></div></div></div>`);
    $('#methods').innerHTML = `<div class="list">${rows.map(r => `<div>${r}</div>`).join('')}</div>${g.tip ? `<p class="small muted" style="margin:8px 2px 0">${esc(g.tip)}</p>` : ''}`;
    $('#custom').addEventListener('input', ev => { h.custom = Math.max(0, parseInt(ev.target.value, 10) || 0); summary(); });
    $('#custom').addEventListener('change', () => drawMethods());
    summary();
  };
  const setMethod = (id, val) => {
    const g = GAME[h.game], d = g.methods.find(x => x.id === id);
    h.m[id] = val;
    if (val && d.kind !== 'any') for (const o of g.methods) if (o.kind !== 'any' && o.kind !== d.kind && !(o.id === 'charm')) h.m[o.id] = 0;
    drawMethods();
  };
  const summary = () => {
    const o = odds(h), c = chance(o.p, 0);
    $('#osum').textContent = oddsText(o.p);
    $('#osub').textContent = `${o.rolls ? o.rolls + (o.rolls === 1 ? ' roll' : ' rolls') + ' · ' : ''}90% chance by ${fmt(c.to90)} encounters`;
  };
  $('#methods').addEventListener('click', ev => {
    const t = ev.target.closest('[data-t]'), s = ev.target.closest('[data-s]');
    if (t) setMethod(t.dataset.t, t.getAttribute('aria-pressed') === 'true' ? 0 : 1);
    if (s) setMethod(s.dataset.s, +s.dataset.i);
  });
  $('#game').addEventListener('change', ev => {
    const prev = h.m; h.game = ev.target.value; h.m = {};
    for (const d of GAME[h.game].methods) if (prev[d.id] !== undefined) h.m[d.id] = d.type === 'select' ? Math.min(prev[d.id] || 0, d.options.length - 1) : prev[d.id];
    drawMethods();
  });
  drawMethods();
  $('#go').addEventListener('click', () => {
    const e = pk.get(); if (!e) { toast('Pick a Pokémon to hunt'); $('#pk-q').focus(); return; }
    h.key = e.k;
    h.step = Math.max(1, parseInt($('#step').value, 10) || 1);
    h.count = Math.max(0, parseInt($('#count').value, 10) || 0);
    S.settings.lastGame = h.game;
    if (edit) { Object.assign(edit, { key: h.key, game: h.game, m: h.m, custom: h.custom, step: h.step, count: h.count }); save(); go('#hunt/' + edit.id); }
    else {
      const n = { id: uid(), key: h.key, game: h.game, m: h.m, custom: h.custom, count: h.count, step: h.step, ms: 0, runAt: null, phases: [], created: Date.now(), done: false };
      S.hunts.push(n); save(); go('#hunt/' + n.id);
    }
  });
  if (edit) $('#del').addEventListener('click', () => openConfirm('Delete this hunt? The count will be lost.', 'Delete', () => { S.hunts = S.hunts.filter(x => x.id !== edit.id); tomb(edit.id); save(); go('#hunts'); }));
}

/* ---------- Counter ---------- */
function viewHunt(view, id) {
  const h = S.hunts.find(x => x.id === id);
  if (!h) return go('#hunts');
  const e = BY[h.key], g = GAME[h.game];
  let shiny = true;
  const steps = [...new Set([1, 3, 5, 10, h.step])].sort((a, b) => a - b);
  view.innerHTML = `
    <div class="top"><a class="back" href="#hunts">${CHEV}Hunts</a><b>${h.done ? 'Finished hunt' : 'Active hunt'}</b><a class="btn sm ghost" href="#edit/${h.id}">Edit</a></div>
    <div class="hero">
      <button class="art" id="art" aria-label="Show normal colors"><img id="artimg" src="${art(e)}" alt="Shiny ${esc(e.n)}"></button>
      <div class="stack" style="gap:6px">
        <div class="small muted">${num(e.s)}</div>
        <h1>${esc(e.n)}</h1>
        <div class="small">${esc(g.name)} · Gen ${g.gen}</div>
        <div class="small muted" id="artlbl">Showing shiny · tap to compare</div>
      </div>
    </div>
    <div class="chips">${methodChips(h).map(c => `<span class="chip">${esc(c)}</span>`).join('') || '<span class="chip">Base odds</span>'}</div>
    <div class="between" style="align-items:flex-end">
      <div><div class="big" id="cnt"></div>
        <div class="small muted" style="margin-top:6px">encounters · <span id="tm"></span><button class="timerbtn" id="tmb"></button></div></div>
      <div class="oddsnow"><span class="small muted">Odds now</span><b id="onow"></b><span class="small muted" id="orolls"></span></div>
    </div>
    <div class="card stack" style="gap:10px">
      <div class="between"><span class="small muted">Chance you'd have found it by now</span><b id="pct" style="font-family:var(--head);font-size:20px"></b></div>
      <div class="bar"><i id="barfill"></i><span class="mark" title="90%"></span></div>
      <div class="between small muted"><span><b id="left" style="color:var(--ink)"></b> <span id="lefttxt"></span></span><span id="times"></span></div>
    </div>
    <div class="between"><span class="small muted">Count by</span>
      <div class="row" id="steps" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${steps.map(s => `<button class="pill" data-step="${s}">+${s}</button>`).join('')}
      <label class="sr" for="cstep">Custom step</label><input id="cstep" class="stepin" type="number" min="1" inputmode="numeric" placeholder="#"></div></div>
    <div class="pad"><button id="dec" aria-label="Undo"></button><button id="inc"></button></div>
    <a class="btn outline wide" href="#log/h/${h.id}">${icon('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.3l6-.7z"/>')}Found it — log shiny</a>
    ${h.phases && h.phases.length ? `<div class="card small"><div class="label" style="margin-bottom:6px">Phases</div>${h.phases.map(p => `<div class="between"><span>${esc(BY[p.key]?.n || p.key)}</span><span class="muted">at ${fmt(p.at)}</span></div>`).join('')}</div>` : ''}
  `;
  const o = odds(h);
  $('#onow').textContent = oddsText(o.p);
  $('#orolls').textContent = o.rolls ? o.rolls + (o.rolls === 1 ? ' roll' : ' rolls') : 'flat odds';
  const paint = () => {
    const c = chance(o.p, h.count);
    $('#cnt').textContent = fmt(h.count);
    $('#pct').textContent = (c.pct * 100).toFixed(1) + '%';
    $('#barfill').style.width = Math.min(100, c.pct * 100) + '%';
    $('#left').textContent = c.left ? fmt(c.left) : '';
    $('#lefttxt').textContent = c.left ? 'more to reach 90%' : 'Past 90% — keep going!';
    $('#times').textContent = c.times.toFixed(2) + '× odds';
    $('#inc').textContent = '+' + h.step; $('#dec').textContent = '−' + h.step;
    $$('[data-step]').forEach(b => b.classList.toggle('on', +b.dataset.step === h.step));
  };
  const elapsed = () => (h.ms || 0) + (h.runAt ? Date.now() - h.runAt : 0);
  const paintTimer = () => { $('#tm').textContent = dur(elapsed()); $('#tmb').textContent = h.runAt ? 'Pause' : (h.ms ? 'Resume' : 'Start timer'); };
  paint(); paintTimer();
  const tick = setInterval(paintTimer, 1000);
  const bump = d => {
    h.count = Math.max(0, h.count + d);
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (err) { }
    paint(); save();
  };
  $('#inc').addEventListener('click', () => bump(h.step));
  $('#dec').addEventListener('click', () => bump(-h.step));
  $('#steps').addEventListener('click', ev => {
    const b = ev.target.closest('[data-step]'); if (!b) return;
    h.step = +b.dataset.step; save(); paint();
  });
  $('#cstep').addEventListener('change', ev => {
    const v = parseInt(ev.target.value, 10); if (!(v > 0)) return;
    h.step = v; save(); if (cleanup) { cleanup(); cleanup = null; } viewHunt(view, id);
  });
  $('#tmb').addEventListener('click', () => {
    if (h.runAt) { h.ms = elapsed(); h.runAt = null; } else h.runAt = Date.now();
    save(); paintTimer();
  });
  $('#art').addEventListener('click', () => {
    shiny = !shiny;
    $('#artimg').src = art(e, shiny);
    $('#artlbl').textContent = shiny ? 'Showing shiny · tap to compare' : 'Showing normal colors · tap for shiny';
    $('#art').setAttribute('aria-label', shiny ? 'Show normal colors' : 'Show shiny colors');
  });
  const key = ev => {
    if (ev.target.closest('input,select,textarea') || $('#sheet:not([hidden])')) return;
    if (ev.key === ' ' || ev.key === 'Enter' || ev.key === 'ArrowUp' || ev.key === '+') { ev.preventDefault(); bump(h.step); }
    else if (ev.key === 'Backspace' || ev.key === 'ArrowDown' || ev.key === '-') { ev.preventDefault(); bump(-h.step); }
  };
  document.addEventListener('keydown', key);
  let lock = null;
  const wake = async () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen'); } catch (err) { } };
  wake(); document.addEventListener('visibilitychange', wake);
  cleanup = () => { clearInterval(tick); document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', wake); try { lock && lock.release(); } catch (err) { } };
}

/* ---------- Log a shiny ---------- */
function viewLog(view, mode, ref) {
  const hunt = mode === 'h' ? S.hunts.find(x => x.id === ref) : null;
  const presetKey = mode === 'k' ? ref : hunt ? hunt.key : null;
  const elapsed = hunt ? (hunt.ms || 0) + (hunt.runAt ? Date.now() - hunt.runAt : 0) : 0;
  const x = {
    key: presetKey && BY[presetKey] ? presetKey : null,
    game: hunt ? hunt.game : S.settings.lastGame,
    method: hunt ? (methodChips(hunt).join(', ') || 'Full odds') : '',
    encounters: hunt ? hunt.count : '',
    date: today(), gender: '',
  };
  view.innerHTML = `
    <div class="top"><a class="back" href="${hunt ? '#hunt/' + hunt.id : '#dex'}">${CHEV}Back</a><b>Log shiny</b><span class="topspacer"></span></div>
    ${hunt ? `<div class="card small" style="color:var(--gold)">Found at ${fmt(hunt.count)} encounters · ${chance(odds(hunt).p, hunt.count).times.toFixed(2)}× odds${elapsed ? ' · ' + dur(elapsed) : ''}</div>` : ''}
    <div class="stack" id="pk"></div>
    <label class="f">Game<select id="lg"><option value="">Unknown</option>${GAMES.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label>
    <label class="f">Method<input id="lm" type="text" value="${esc(x.method)}" placeholder="Optional"></label>
    <div class="stats" style="grid-template-columns:repeat(2,minmax(0,1fr))">
      <label class="f">Encounters<input id="le" type="number" min="0" inputmode="numeric" value="${esc(x.encounters)}"></label>
      <label class="f">Date caught<input id="ld" type="date" value="${x.date}"></label>
      <label class="f">Nickname<input id="ln" type="text" placeholder="Optional"></label>
      <label class="f">Ball<input id="lb" type="text" placeholder="Optional"></label>
    </div>
    <div class="stack" style="gap:6px"><span class="small muted">Gender</span><div class="seg" id="lgen" style="background:var(--card)">
      ${['Female', 'Male', 'Unknown'].map(gg => `<button type="button" data-g="${gg}">${gg}</button>`).join('')}</div>
      <span class="small muted" id="gnote"></span></div>
    <label class="f">Notes<input id="lno" type="text" placeholder="Optional"></label>
    ${hunt ? `<button class="btn gold wide" id="save">Save &amp; end hunt</button>
      <button class="btn wide" id="phase">Save &amp; keep hunting (phase)</button>` : `<button class="btn gold wide" id="save">Save to Shiny Dex</button>`}
  `;
  let gender = '';
  const pk = picker($('#pk'), { key: x.key, label: 'Pokémon', onPick: () => gnote() });
  $('#lg').value = x.game || '';
  const finalKey = () => {
    const e = pk.get(); if (!e) return null;
    if (gender === 'Female' && e.t === 0) { const f = femaleOf(e.s); if (f) return f.k; }
    if (gender === 'Male' && e.t === 2) return String(e.s);
    return e.k;
  };
  const gnote = () => { const e = pk.get(), k = finalKey(); $('#gnote').textContent = e && k && k !== e.k ? `Will be saved as ${BY[k].n}` : ''; };
  $('#lgen').addEventListener('click', ev => {
    const b = ev.target.closest('[data-g]'); if (!b) return;
    gender = gender === b.dataset.g ? '' : b.dataset.g;
    $$('#lgen button').forEach(z => z.classList.toggle('on', z.dataset.g === gender)); gnote();
  });
  const commit = () => {
    const k = finalKey(); if (!k) { toast('Pick which Pokémon you found'); $('#pk-q').focus(); return null; }
    const rec = {
      id: uid(), key: k, game: $('#lg').value, method: $('#lm').value.trim(),
      encounters: parseInt($('#le').value, 10) || 0, date: $('#ld').value || today(),
      nickname: $('#ln').value.trim(), ball: $('#lb').value.trim(), gender, notes: $('#lno').value.trim(),
      ms: hunt ? elapsed : 0, hunt: hunt ? hunt.id : null, added: Date.now(),
    };
    if (rec.game) S.settings.lastGame = rec.game;
    S.shinies.push(rec);
    return rec;
  };
  $('#save').addEventListener('click', () => {
    const rec = commit(); if (!rec) return;
    if (hunt) { hunt.done = true; hunt.doneAt = Date.now(); if (hunt.runAt) { hunt.ms = elapsed; hunt.runAt = null; } }
    save(); toast(`${BY[rec.key].n} added to your Shiny Dex`); go(hunt ? '#hunts' : '#dex');
  });
  if (hunt) $('#phase').addEventListener('click', () => {
    const rec = commit(); if (!rec) return;
    hunt.phases = hunt.phases || []; hunt.phases.push({ at: hunt.count, key: rec.key });
    save(); toast(`${BY[rec.key].n} logged — hunt continues`); go('#hunt/' + hunt.id);
  });
}

/* ---------- Shiny Dex ---------- */
let selecting = false, selected = new Set();
function viewDex(view) {
  const ui = S.ui;
  view.innerHTML = `
    <div class="between"><h1>Shiny Dex</h1><div class="row" style="gap:8px">
      <button class="btn sm" id="sel"></button><a class="btn sm outline" href="#import">Import</a></div></div>
    <div class="stack" style="gap:6px"><div class="between small"><span><b id="ownN" style="font-family:var(--head);font-size:16px"></b> <span class="muted" id="ownT"></span></span><span class="muted" id="ownP"></span></div>
      <div class="bar"><i id="ownBar"></i></div></div>
    <div><label class="sr" for="dq">Search Shiny Dex</label><input id="dq" type="search" placeholder="Search name or #" value="${esc(ui.q)}"></div>
    <div class="seg" id="flt">${[['all', 'All'], ['owned', 'Owned'], ['missing', 'Missing']].map(([k, l]) => `<button data-f="${k}">${l}</button>`).join('')}</div>
    <div class="list">
      <div class="mrow"><span>All forms &amp; gender variants</span><button class="switch" id="tForms" aria-label="All forms and gender variants"></button></div>
      <div class="mrow"><span id="tOldL">Skip gender variants, Gen 1–4</span><button class="switch" id="tOld" aria-label="Skip gender variants for Gen 1 to 4 Pokémon"></button></div>
    </div>
    <div class="scrollx" id="gens">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="pill" data-gen="${n}">${n ? 'Gen ' + n : 'All gens'}</button>`).join('')}</div>
    <div class="small muted" id="gnote"></div>
    <div class="grid" id="grid"></div>
    <div id="selbar" hidden style="position:sticky;bottom:96px"><button class="btn gold wide" id="markSel"></button></div>
  `;
  const draw = () => {
    const own = owned();
    const vis = visibleDex();
    const have = vis.filter(e => own.has(e.k)).length;
    $('#ownN').textContent = fmt(have);
    $('#ownT').textContent = `of ${fmt(vis.length)} ${S.settings.forms ? 'entries' : 'species'} owned`;
    $('#ownP').textContent = vis.length ? Math.floor(have / vis.length * 100) + '%' : '';
    $('#ownBar').style.width = (vis.length ? have / vis.length * 100 : 0) + '%';
    $$('#flt button').forEach(b => b.classList.toggle('on', b.dataset.f === ui.filter));
    $$('#gens .pill').forEach(b => b.classList.toggle('on', +b.dataset.gen === ui.gen));
    $('#tForms').setAttribute('aria-pressed', S.settings.forms);
    $('#tOld').setAttribute('aria-pressed', S.settings.forms && S.settings.skipOld);
    $('#tOld').disabled = !S.settings.forms; $('#tOldL').style.color = S.settings.forms ? '' : 'var(--dim)';
    $('#sel').textContent = selecting ? 'Done' : 'Select';
    let list = ui.gen ? vis.filter(e => e.g === ui.gen) : vis;
    const genHave = list.filter(e => own.has(e.k)).length;
    $('#gnote').textContent = `${ui.gen ? 'Gen ' + ui.gen : 'All gens'} · ${fmt(list.length - genHave)} of ${fmt(list.length)} left`;
    if (ui.q) { const n = norm(ui.q); list = /^\d+$/.test(n) ? list.filter(e => String(e.s).startsWith(String(+n))) : list.filter(e => norm(e.n).includes(n)); }
    if (ui.filter === 'owned') list = list.filter(e => own.has(e.k));
    if (ui.filter === 'missing') list = list.filter(e => !own.has(e.k));
    $('#grid').innerHTML = list.length ? list.map(e => {
      const o = own.has(e.k);
      return `<button class="tile ${o ? 'own' : 'miss'} ${selected.has(e.k) ? 'sel' : ''}" data-k="${esc(e.k)}" aria-label="${esc(e.n)}${o ? ', owned' : ', not caught'}">
        <img src="${spr(e)}" alt="" loading="lazy" width="56" height="56"><span class="num">${num(e.s)}</span><span class="n">${esc(e.n)}</span></button>`;
    }).join('') : `<div class="empty" style="grid-column:1/-1">Nothing here with these filters.</div>`;
    $('#selbar').hidden = !selecting;
    $('#markSel').textContent = selected.size ? `Mark ${selected.size} as owned` : 'Tap Pokémon to select';
    $('#markSel').disabled = !selected.size;
  };
  draw();
  $('#flt').addEventListener('click', ev => { const b = ev.target.closest('[data-f]'); if (!b) return; ui.filter = b.dataset.f; save(); draw(); });
  $('#gens').addEventListener('click', ev => { const b = ev.target.closest('[data-gen]'); if (!b) return; ui.gen = +b.dataset.gen; save(); draw(); });
  $('#dq').addEventListener('input', ev => { ui.q = ev.target.value; clearTimeout(draw.t); draw.t = setTimeout(() => { save(); draw(); }, 150); });
  $('#tForms').addEventListener('click', () => { S.settings.forms = !S.settings.forms; save(); draw(); });
  $('#tOld').addEventListener('click', () => { S.settings.skipOld = !S.settings.skipOld; save(); draw(); });
  $('#sel').addEventListener('click', () => { selecting = !selecting; selected.clear(); draw(); });
  $('#markSel').addEventListener('click', () => {
    const now = Date.now();
    for (const k of selected) S.shinies.push({ id: uid(), key: k, game: '', method: '', encounters: 0, date: '', added: now, source: 'select' });
    toast(`${selected.size} marked as owned`);
    selected.clear(); selecting = false; save(); draw();
  });
  $('#grid').addEventListener('click', ev => {
    const t = ev.target.closest('.tile'); if (!t) return;
    const k = t.dataset.k;
    if (selecting) { selected.has(k) ? selected.delete(k) : selected.add(k); t.classList.toggle('sel'); $('#markSel').textContent = selected.size ? `Mark ${selected.size} as owned` : 'Tap Pokémon to select'; $('#markSel').disabled = !selected.size; return; }
    openDetail(k, draw);
  });
  cleanup = () => { selecting = false; selected.clear(); };
}

/* ---------- sheet (detail + confirm) ---------- */
function openSheet(html) {
  const sh = $('#sheet');
  sh.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html}</div>`;
  sh.hidden = false;
  sh.onclick = ev => { if (ev.target === sh || ev.target.closest('[data-close]')) closeSheet(); };
  const f = sh.querySelector('button, a'); f && f.focus();
  return sh.firstElementChild;
}
function closeSheet() { const sh = $('#sheet'); if (sh) { sh.hidden = true; sh.innerHTML = ''; } }
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeSheet(); });
function openConfirm(msg, yes, fn) {
  const p = openSheet(`<p style="margin:4px 0">${esc(msg)}</p><button class="btn danger wide" id="cy">${esc(yes)}</button><button class="btn wide" data-close>Cancel</button>`);
  $('#cy', p).addEventListener('click', () => { closeSheet(); fn(); });
}
function openDetail(k, redraw) {
  const e = BY[k];
  const mine = S.shinies.filter(x => x.key === k);
  const p = openSheet(`
    <div class="between"><span class="small muted">${num(e.s)} · Gen ${e.g}</span><button class="btn sm ghost" data-close>Close</button></div>
    <img class="bigart" src="${art(e, true)}" alt="Shiny ${esc(e.n)}" style="${mine.length ? '' : 'filter:brightness(0)'}">
    <h2 style="text-align:center">${esc(e.n)}</h2>
    ${mine.length ? `<div class="list">${mine.map(x => `<div class="between"><div><div>${esc(GAME[x.game]?.name || 'Game unknown')}${x.nickname ? ' · “' + esc(x.nickname) + '”' : ''}</div>
      <div class="small muted">${[x.method, x.encounters ? fmt(x.encounters) + ' encounters' : '', x.ms ? dur(x.ms) : '', x.ball, x.gender, x.date].filter(Boolean).map(esc).join(' · ') || 'No details'}</div>
      ${x.notes ? `<div class="small muted">${esc(x.notes)}</div>` : ''}</div>
      <button class="btn sm danger" data-del="${x.id}" aria-label="Remove this entry">Remove</button></div>`).join('')}</div>`
      : `<p class="muted" style="text-align:center;margin:0">Not caught yet.</p>`}
    <div class="row"><a class="btn gold grow" href="#new/${encodeURIComponent(k)}">Hunt this</a><a class="btn grow" href="#log/k/${encodeURIComponent(k)}">Log one</a></div>
    ${mine.length ? '' : `<button class="btn ghost wide" id="quick">Just mark as owned</button>`}
  `);
  p.addEventListener('click', ev => {
    const d = ev.target.closest('[data-del]');
    if (d) { S.shinies = S.shinies.filter(x => x.id !== d.dataset.del); tomb(d.dataset.del); save(); closeSheet(); redraw(); openDetail(k, redraw); }
    if (ev.target.closest('#quick')) { S.shinies.push({ id: uid(), key: k, game: '', method: '', encounters: 0, date: '', added: Date.now(), source: 'quick' }); save(); closeSheet(); redraw(); toast(`${e.n} marked as owned`); }
  });
}

/* ---------- Import ---------- */
const GLOOK = new Map();
for (const g of GAMES) { GLOOK.set(norm(g.name), g.id); GLOOK.set(norm(g.id), g.id); for (const a of g.alias) GLOOK.set(norm(a), g.id); GLOOK.set('pokemon' + norm(g.name), g.id); }
const gameOf = s => GLOOK.get(norm(s)) || null;

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === '\t' || c === ';') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}
function matchMon(raw) {
  let s = raw.trim().replace(/!/g, ' exclamation').replace(/\?/g, ' question'), female = false;
  const exact = LOOK.get(norm(s));
  if (exact && exact.length === 1) return { status: 'ok', key: exact[0].k };
  if (/(♀|\bfemale\b|\(f\)|\bf$)/i.test(s)) { female = true; s = s.replace(/(♀|\bfemale\b|\(f\)|\bf$)/ig, '').trim(); }
  s = s.replace(/^#/, '').replace(/[♂]|\bmale\b/ig, '').trim();
  const n = norm(s);
  if (!n) return { status: 'none' };
  let hits = LOOK.get(n) || (/^\d+$/.test(n) ? LOOK.get(String(+n)) : null);
  if (!hits) { const n2 = norm(s.replace(FORM_FILLER, ' ')); if (n2 && n2 !== n) hits = LOOK.get(n2); }
  if (!hits) {
    const c = DEX.filter(e => norm(e.n).includes(n));
    if (c.length === 1) hits = c;
    else if (c.length > 1) return { status: 'pick', options: c.slice(0, 12).map(e => e.k) };
  }
  if (!hits || !hits.length) return { status: 'none' };
  let e = hits.find(x => x.t === 0) || hits[0];
  if (hits.length > 1 && !hits.some(x => x.t === 0)) return { status: 'pick', options: hits.map(x => x.k) };
  if (female && e.t === 0) { const f = femaleOf(e.s); if (f) e = f; }
  return { status: 'ok', key: e.k };
}
function lineToRec(cells, cols) {
  const r = { mon: '', game: null, method: [], encounters: 0, date: '', nickname: '', ball: '' };
  if (cols) {
    const get = n => cols[n] != null ? (cells[cols[n]] || '') : '';
    r.mon = get('mon'); r.game = gameOf(get('game')); r.method = get('method') ? [get('method')] : [];
    r.encounters = parseInt(get('encounters'), 10) || 0; r.date = get('date'); r.nickname = get('nickname'); r.ball = get('ball');
    if (!r.game && get('game')) r.method.push(get('game'));
  } else {
    r.mon = cells[0] || '';
    for (const c of cells.slice(1)) {
      if (!c) continue;
      if (gameOf(c)) r.game = gameOf(c);
      else if (/^\d[\d,]*$/.test(c)) r.encounters = parseInt(c.replace(/,/g, ''), 10);
      else if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(c) || /^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(c)) r.date = c;
      else if (/^(female|♀|f)$/i.test(c)) r.mon += ' female';
      else r.method.push(c);
    }
  }
  r.method = r.method.join(', ');
  return Object.assign(r, matchMon(r.mon));
}
function parseText(text, csvMode) {
  if (csvMode) {
    const rows = parseCSV(text); if (!rows.length) return [];
    const head = rows[0].map(norm);
    const find = (...names) => { const i = head.findIndex(h => names.includes(h)); return i < 0 ? null : i; };
    const mon = find('pokemon', 'name', 'species', 'mon', 'dex', 'dexnumber', 'number', 'pokemonname');
    if (mon != null) {
      const cols = { mon, game: find('game', 'version', 'origin', 'origingame'), method: find('method', 'hunt', 'huntingmethod'), encounters: find('encounters', 'count', 'resets', 'eggs', 'encounter'), date: find('date', 'datecaught', 'caught', 'datefound'), nickname: find('nickname', 'nick'), ball: find('ball', 'pokeball') };
      return rows.slice(1).map(r => lineToRec(r, cols));
    }
    return rows.map(r => lineToRec(r));
  }
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => lineToRec(l.split(/\s*[,\t;|]\s*|\s+-\s+/)));
}

let IMP = { tab: 'paste', text: '', rows: [], defGame: '', skip: true, gridGen: 1, grid: new Set() };
function viewImport(view) {
  view.innerHTML = `
    <div class="between"><h1>Import</h1></div>
    <div class="seg" id="itab" style="background:var(--card)">${[['paste', 'Paste list'], ['csv', 'CSV file'], ['grid', 'Tap grid']].map(([k, l]) => `<button data-t="${k}">${l}</button>`).join('')}</div>
    <div id="ibody" class="stack" style="gap:14px"></div>
    <div class="label" style="margin-top:12px">Sync across devices</div>
    <div class="card stack" id="synccard"></div>
    <div class="label" style="margin-top:12px">Backup</div>
    <div class="card stack">
      <p class="small muted" style="margin:0">Download a copy of all your hunts and shinies, or restore from one. Restoring replaces what's here${Sync.cfg ? ' and on your synced devices' : ''}.</p>
      <div class="row"><button class="btn grow" id="exp">Export backup</button><label class="btn grow" for="restore">Restore backup</label><input id="restore" type="file" accept=".json,application/json" class="sr"></div>
    </div>
  `;
  const draw = () => { $$('#itab button').forEach(b => b.classList.toggle('on', b.dataset.t === IMP.tab)); IMP.tab === 'grid' ? drawGrid() : drawList(); };
  $('#itab').addEventListener('click', ev => { const b = ev.target.closest('[data-t]'); if (!b) return; IMP.tab = b.dataset.t; IMP.rows = []; IMP.text = ''; draw(); });

  const drawList = () => {
    const csv = IMP.tab === 'csv';
    $('#ibody').innerHTML = `
      <p class="small muted" style="margin:0">${csv
        ? 'Columns are matched by their header names: Pokémon (or name / dex #), game, method, encounters, date, nickname, ball. With no header row, columns are read the same way as a pasted list.'
        : 'One per line. Start with a name or dex number, then add the game, method or encounter count if you have them, separated by commas. Add “female” or ♀ for gender variants.'}</p>
      ${csv ? `<label class="btn" for="csvf">Choose CSV file</label><input id="csvf" type="file" accept=".csv,.tsv,.txt,text/csv" class="sr"><span class="small muted" id="csvn"></span>`
        : `<label class="sr" for="ptext">Paste your shinies</label><textarea id="ptext" placeholder="Ralts, Scarlet\n#0447\nGible, Brilliant Diamond, Masuda, 412\nAlolan Vulpix\nPikachu female, Sword">${esc(IMP.text)}</textarea>`}
      <label class="f">Game for lines with none<select id="defg"><option value="">Unknown</option>${GAMES.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select></label>
      <div class="mrow"><div><div>Skip ones I already own</div><div class="small muted">Off adds them again as extra copies</div></div><button class="switch" id="skip" aria-label="Skip ones I already own"></button></div>
      <div id="prev"></div>
      <button class="btn gold wide" id="add" disabled>Add to Shiny Dex</button>`;
    $('#defg').value = IMP.defGame;
    $('#skip').setAttribute('aria-pressed', IMP.skip);
    const refresh = () => {
      const own = owned();
      const rows = IMP.rows;
      const ok = rows.filter(r => r.status === 'ok' && !(IMP.skip && own.has(r.key)));
      const counts = { ok: rows.filter(r => r.status === 'ok').length, pick: rows.filter(r => r.status === 'pick').length, none: rows.filter(r => r.status === 'none').length };
      $('#prev').innerHTML = rows.length ? `
        <div class="between" style="margin-bottom:8px"><span class="label">Preview</span><span class="small muted">${counts.ok} matched${counts.pick ? ` · ${counts.pick} to check` : ''}${counts.none ? ` · ${counts.none} not found` : ''}</span></div>
        <div class="list preview">${rows.map((r, i) => {
          const e = r.key && BY[r.key], dupe = e && IMP.skip && own.has(r.key);
          const st = r.status === 'ok' ? (dupe ? '<span class="st muted">=</span>' : '<span class="st ok">✓</span>') : r.status === 'pick' ? '<span class="st warn">?</span>' : '<span class="st bad">✕</span>';
          const name = r.status === 'ok' ? `${esc(e.n)} <span class="muted small">${num(e.s)}${dupe ? ' · already owned' : ''}</span>`
            : r.status === 'pick' ? `<select data-pick="${i}" aria-label="Which ${esc(r.mon)}?"><option value="">Which “${esc(r.mon)}”?</option>${r.options.map(k => `<option value="${esc(k)}">${esc(BY[k].n)}</option>`).join('')}</select>`
            : `<span class="bad">“${esc(r.mon)}”</span> <span class="muted small">not found</span>`;
          const gm = r.game || IMP.defGame;
          return `<div class="row small">${st}<span class="grow">${name}</span><span class="muted">${esc(gm ? GAME[gm].name : '')}</span></div>`;
        }).join('')}</div>` : '';
      $('#add').disabled = !ok.length;
      $('#add').textContent = ok.length ? `Add ${ok.length} to Shiny Dex` : 'Add to Shiny Dex';
    };
    const parse = (text, csvMode) => { IMP.text = text; IMP.rows = parseText(text, csvMode); refresh(); };
    if (csv) $('#csvf').addEventListener('change', async ev => { const f = ev.target.files[0]; if (!f) return; $('#csvn').textContent = f.name; parse(await f.text(), true); });
    else { $('#ptext').addEventListener('input', ev => { clearTimeout(drawList.t); drawList.t = setTimeout(() => parse(ev.target.value, false), 250); }); if (IMP.text) parse(IMP.text, false); }
    $('#defg').addEventListener('change', ev => { IMP.defGame = ev.target.value; refresh(); });
    $('#skip').addEventListener('click', () => { IMP.skip = !IMP.skip; $('#skip').setAttribute('aria-pressed', IMP.skip); refresh(); });
    $('#prev').addEventListener('change', ev => {
      const s = ev.target.closest('[data-pick]'); if (!s || !s.value) return;
      const r = IMP.rows[+s.dataset.pick]; r.status = 'ok'; r.key = s.value; refresh();
    });
    $('#add').addEventListener('click', () => {
      const own = owned(), now = Date.now(); let n = 0;
      for (const r of IMP.rows) {
        if (r.status !== 'ok' || (IMP.skip && own.has(r.key))) continue;
        own.add(r.key);
        S.shinies.push({ id: uid(), key: r.key, game: r.game || IMP.defGame || '', method: r.method || '', encounters: r.encounters || 0, date: r.date || '', nickname: r.nickname || '', ball: r.ball || '', added: now, source: 'import' });
        n++;
      }
      save(); IMP.rows = []; IMP.text = ''; toast(`${n} added to your Shiny Dex`); go('#dex');
    });
  };

  const drawGrid = () => {
    const own = owned();
    const list = visibleDex().filter(e => e.g === IMP.gridGen);
    $('#ibody').innerHTML = `
      <p class="small muted" style="margin:0">Tap everything you already have, one gen at a time. Silhouettes are ones you don't own yet. Forms follow the switches on the Shiny Dex page.</p>
      <div class="scrollx" id="ggens">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="pill ${n === IMP.gridGen ? 'on' : ''}" data-gen="${n}">Gen ${n}</button>`).join('')}</div>
      <div class="row"><button class="btn sm" id="gall">Select all left in Gen ${IMP.gridGen}</button><button class="btn sm ghost" id="gnone">Clear</button></div>
      <div class="grid" id="ggrid">${list.map(e => {
        const o = own.has(e.k), s = IMP.grid.has(e.k);
        return `<button class="tile ${o || s ? 'own' : 'miss'} ${s ? 'sel' : ''}" data-k="${esc(e.k)}" ${o ? 'disabled' : ''} aria-pressed="${s}" aria-label="${esc(e.n)}${o ? ', already owned' : ''}"><img src="${spr(e)}" alt="" loading="lazy" width="56" height="56"><span class="num">${num(e.s)}</span><span class="n">${esc(e.n)}</span></button>`;
      }).join('')}</div>
      <div style="position:sticky;bottom:96px"><button class="btn gold wide" id="gadd"></button></div>`;
    const lbl = () => { $('#gadd').textContent = IMP.grid.size ? `Add ${IMP.grid.size} to Shiny Dex` : 'Tap Pokémon you own'; $('#gadd').disabled = !IMP.grid.size; };
    lbl();
    $('#ggens').addEventListener('click', ev => { const b = ev.target.closest('[data-gen]'); if (!b) return; IMP.gridGen = +b.dataset.gen; drawGrid(); });
    $('#ggrid').addEventListener('click', ev => {
      const t = ev.target.closest('.tile'); if (!t || t.disabled) return;
      const k = t.dataset.k; const on = !IMP.grid.has(k);
      on ? IMP.grid.add(k) : IMP.grid.delete(k);
      t.classList.toggle('sel', on); t.classList.toggle('own', on); t.classList.toggle('miss', !on); t.setAttribute('aria-pressed', on); lbl();
    });
    $('#gall').addEventListener('click', () => { list.forEach(e => { if (!own.has(e.k)) IMP.grid.add(e.k); }); drawGrid(); });
    $('#gnone').addEventListener('click', () => { list.forEach(e => IMP.grid.delete(e.k)); drawGrid(); });
    $('#gadd').addEventListener('click', () => {
      const now = Date.now();
      for (const k of IMP.grid) S.shinies.push({ id: uid(), key: k, game: '', method: '', encounters: 0, date: '', added: now, source: 'grid' });
      const n = IMP.grid.size; IMP.grid.clear(); save(); toast(`${n} added to your Shiny Dex`); drawGrid();
    });
  };

  const drawSync = () => {
    const c = $('#synccard');
    if (Sync.cfg) {
      c.innerHTML = `<div class="between"><div><div>Synced with <b>${esc(Sync.cfg.repo)}</b></div><div class="small muted" data-sync>${esc(Sync.text())}</div></div></div>
        <div class="row"><button class="btn grow" id="snow">Sync now</button><button class="btn ghost grow" id="soff">Disconnect</button></div>
        <p class="small muted" style="margin:0">Your token is saved in this browser only. Disconnecting removes it here and keeps your data.</p>`;
      Sync.paint();
      $('#snow').addEventListener('click', () => Sync.run());
      $('#soff').addEventListener('click', () => openConfirm('Stop syncing on this device? Your data stays here and in your repo.', 'Disconnect', () => { Sync.cfg = null; Sync.branchOk = false; Sync.store(); clearTimeout(Sync.t); toast('Disconnected'); drawSync(); }));
      return;
    }
    c.innerHTML = `<p class="small muted" style="margin:0">Save your hunts and shinies to this site's GitHub repo so every device you use stays in sync. They go on a separate <b>data</b> branch, so saving never rebuilds the site.</p>
      <details><summary class="small" style="cursor:pointer">How to set it up</summary>
        <ol class="small muted" style="margin:8px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:6px">
          <li>On GitHub, go to Settings → Developer settings → Personal access tokens → <b>Fine-grained tokens</b> → Generate new token.</li>
          <li>Repository access: <b>Only select repositories</b> → pick this site's repo.</li>
          <li>Permissions → Repository permissions → <b>Contents: Read and write</b>. Nothing else is needed.</li>
          <li>Generate it, copy it, and paste it below. Do the same on each device. The same token works everywhere.</li>
        </ol>
        <p class="small muted" style="margin:8px 0 0">If the repo is public, anyone who opens it can see your shiny list.</p></details>
      <label class="f">Repo<input id="srepo" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username/shinyhunt" value="${esc(guessRepo())}"></label>
      <label class="f">Fine-grained token<input id="stok" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>
      <div class="small bad" id="serr"></div>
      <button class="btn gold" id="sgo">Connect</button>`;
    $('#sgo').addEventListener('click', async () => {
      const repo = $('#srepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$|\/$/g, '');
      const token = $('#stok').value.trim();
      const err = m => { $('#serr').textContent = m; $('#sgo').disabled = false; $('#sgo').textContent = 'Connect'; };
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) return err('Enter the repo as username/repo-name');
      if (!token) return err('Paste your token');
      $('#sgo').disabled = true; $('#sgo').textContent = 'Checking…'; $('#serr').textContent = '';
      Sync.cfg = { repo, token };
      try {
        const r = await Sync.api('');
        if (r.status === 404) throw new SyncError('Can’t find that repo, or the token doesn’t have access to it');
        if (!r.ok) throw new SyncError('GitHub error ' + r.status);
        Sync.store(); Sync.branchOk = false;
        toast('Connected — syncing now');
        drawSync(); await Sync.run();
      } catch (e) { Sync.cfg = null; err(e instanceof SyncError ? e.message : 'Couldn’t reach GitHub'); }
    });
  };
  drawSync();

  $('#exp').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'shinyhunt', exported: new Date().toISOString(), hunts: S.hunts, shinies: S.shinies, settings: S.settings }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `shinyhunt-backup-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#restore').addEventListener('change', async ev => {
    const f = ev.target.files[0]; if (!f) return;
    let d; try { d = JSON.parse(await f.text()); } catch (err) { toast('That file is not a backup'); return; }
    if (!d || !Array.isArray(d.shinies) || !Array.isArray(d.hunts)) { toast('That file is not a backup'); return; }
    openConfirm(`Replace everything here with this backup (${d.shinies.length} shinies, ${d.hunts.length} hunts)?`, 'Replace my data', () => {
      const now = Date.now();
      const hunts = d.hunts.filter(x => x && x.id).map(x => Object.assign({}, x, { u: now }));
      const shinies = d.shinies.filter(x => x && x.id && BY[x.key]).map(x => Object.assign({}, x, { u: now }));
      const keep = new Set([...hunts, ...shinies].map(x => x.id));
      for (const x of [...S.hunts, ...S.shinies]) if (!keep.has(x.id)) S.deleted[x.id] = now;
      for (const id of keep) delete S.deleted[id];
      S.hunts = hunts; S.shinies = shinies; if (d.settings) Object.assign(S.settings, d.settings, { u: now });
      save(); toast('Backup restored'); go('#dex');
    });
    ev.target.value = '';
  });
  draw();
}

/* ---------- start ---------- */
load();
fetch('data/dex.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(rows => {
  DEX = rows.map(([k, s, n, g, t, sp, h]) => ({ k, s, n, g, t, sp, h: h || null }));
  BY = Object.fromEntries(DEX.map(e => [e.k, e]));
  buildLookup();
  S.hunts = S.hunts.filter(h => BY[h.key] && GAME[h.game]);
  resnap();
  window.addEventListener('hashchange', route);
  route();
  Sync.start();
}).catch(() => {
  $('#view').innerHTML = '<p class="empty">Could not load the Pokédex data. If you opened index.html straight from your files, run it from GitHub Pages or a local web server instead.</p>';
});
})();
