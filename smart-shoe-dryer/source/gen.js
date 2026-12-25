const fs = require('fs')
const path = require('path')
const dir = __dirname
const tpl = fs.readFileSync(path.join(dir, 'template.vue'), 'utf8')
const icons = JSON.parse(fs.readFileSync(path.join(dir, 'icons.json'), 'utf8'))
const PREFIX = 'shoedryer/esp32-01'

// CSS level-halaman: melepas bungkus Dashboard 2.0 supaya template mengisi seluruh
// lebar/halaman, tanpa padding kartu, tanpa tinggi tetap, dan tanpa scrollbar dalam.
const PAGE_FIX_CSS = `/* full-bleed: sembunyikan chrome Dashboard 2.0 (navigasi custom ada di template) */
.v-app-bar, .v-navigation-drawer, .v-bottom-navigation, .v-footer { display: none !important; }
.v-main { padding: 0 !important; }
.v-main__wrap { max-width: none !important; }
.nrdb-ui-page { padding: 0 !important; max-width: none !important; }
.nrdb-layout-group--grid { padding: 0 !important; }

/* group: penuh, tanpa kartu/padding, tinggi mengikuti isi (bukan baris grid) */
.nrdb-ui-group { width: 100% !important; max-width: none !important; height: auto !important; }
.nrdb-ui-group .v-card { background: transparent !important; border: 0 !important;
  box-shadow: none !important; border-radius: 0 !important; }
.nrdb-ui-group .v-card-text { padding: 0 !important; }
/* judul group ("main") tidak dipakai: navigasi sudah ada di template */
.nrdb-ui-group .v-card-item { display: none !important; }

/* ui-template: satu scrollbar saja (halaman), tidak ada kotak scroll di dalam */
.nrdb-ui-widget.nrdb-ui-template { display: block !important; height: auto !important; min-height: 0 !important;
  overflow: visible !important; grid-template-rows: none !important; grid-row-end: auto !important; }
.nrdb-ui-widget.nrdb-ui-template > .sd { grid-row-end: auto !important; height: auto !important; }

html, body, .v-application, .v-application__wrap { overflow-x: hidden; }
`

const fnRead = `// Smart Shoe Dryer — Phase 1–3 core
// Broker: Mosquitto lokal 127.0.0.1:1883 | Prefix: ${PREFIX} (edit once here)
// telemetry / state / status -> dashboard, device rules, sessions, notify events.

const PREFIX = '${PREFIX}';
const REASONS = { boot:'Powered on, no cycle running', manual:'Stopped by hand',
  timer:'Timer complete', dry:'Dry — humidity reached target',
  over_temp:'Safety cutoff at 45 °C', sensor_fail:'Sensor unreadable' };

const now = Date.now();
const out = [];
const pushUi = (kind, extra) => out.push({ ui: { kind, ...extra } });
const pushMq = (payload) => out.push({ topic: PREFIX + '/cmd', payload: String(payload), qos: 1, retain: false });

function pushHistory () {
  pushUi('history', { sessions: flow.get('sd:sessions') || [] });
}

function finalize (state, reason) {
  const cur = flow.get('sd:cur');
  if (!cur) return;
  const end = now;
  // down-sample samples so the retained payload stays small
  const step = Math.max(1, Math.ceil(cur.samples.length / 120));
  const samples = cur.samples.filter((_, i) => i % step === 0);
  const last = cur.samples[cur.samples.length - 1] || {};
  const session = {
    id: cur.id,
    start: cur.start,
    plannedMin: cur.plannedMin || 0,
    actualMin: Math.max(1, Math.round((end - cur.start) / 60000)),
    endReason: reason || (state === 'FAULT' ? 'over_temp' : 'timer'),
    startRh: Number.isFinite(cur.startRh) ? cur.startRh : (samples[0] ? samples[0].h : 0),
    endRh: Number.isFinite(last.h) ? last.h : (flow.get('sd:lastH') || 0),
    peakTemp: flow.get('sd:peakT') || null,
    samples
  };
  const sessions = flow.get('sd:sessions') || [];
  sessions.push(session);
  while (sessions.length > 40) sessions.shift();
  flow.set('sd:sessions', sessions);
  flow.set('sd:cur', null);
  flow.set('sd:peakT', null);
}

if (msg.topic === PREFIX + '/status') {
  const v = String(msg.payload);
  flow.set('sd:online', v === 'online');
  pushUi('status', { value: v });
  return out;
}

if (msg.topic === PREFIX + '/state' && msg.payload) {
  let p;
  try { p = typeof msg.payload === 'string' ? JSON.parse(msg.payload) : msg.payload; } catch (e) { return null; }
  if (p && p.state) {
    const prev = flow.get('sd:state');
    const seen = flow.get('sd:seenState') === true;
    flow.set('sd:seenState', true);
    flow.set('sd:state', p.state);
    flow.set('sd:fan', p.fan || 0);
    flow.set('sd:dur', p.duration_min || 0);
    flow.set('sd:remain', p.remain_s || 0);
    flow.set('sd:reason', p.reason);
    if (p.state === 'RUNNING' && prev !== 'RUNNING' && !flow.get('sd:cur')) {
      flow.set('sd:cur', { id: now, start: now, plannedMin: p.duration_min || 0, startRh: flow.get('sd:lastH'), samples: [] });
      flow.set('sd:startedAt', now);
      flow.set('sd:peakT', null);
    }
    // a non-running state, or a fresh cycle, re-arms the auto-stop latch
    if (p.state !== 'RUNNING' || prev !== 'RUNNING') {
      flow.set('sd:autoStopAt', 0);
      flow.set('sd:overTempAt', 0);
    }
    if (['DONE', 'FAULT', 'IDLE'].includes(p.state)) finalize(p.state, p.reason);
    pushUi('state', { state: p.state, reason: p.reason, duration_min: p.duration_min, remain_s: p.remain_s, fan: p.fan });
    pushHistory();
    // only announce real transitions, never the retained replay on restart
    if (seen && (p.state === 'DONE' || p.state === 'FAULT') && prev !== p.state) {
      out.push({ notify: { kind: p.state === 'FAULT' ? 'fault' : 'done', text: REASONS[p.reason] || p.state } });
    }
    return out;
  }
}

if (msg.topic === PREFIX + '/telemetry') {
  let p;
  try { p = typeof msg.payload === 'string' ? JSON.parse(msg.payload) : msg.payload; } catch (e) { return null; }
  if (!p || typeof p.t !== 'number' || typeof p.h !== 'number') return null;

  const { t, h, fan: f, state: s, duration_min: dm, remain_s: rs, rssi, uptime_s } = p;
  flow.set('sd:online', true);
  flow.set('sd:fan', f || 0);
  flow.set('sd:state', s || 'IDLE');
  flow.set('sd:lastH', h);
  if (Number.isFinite(dm)) flow.set('sd:dur', dm);
  if (Number.isFinite(rs)) flow.set('sd:remain', rs);
  const pk = flow.get('sd:peakT');
  if (!Number.isFinite(pk) || t > pk) flow.set('sd:peakT', t);

  // keep 12 min so the 10-min dry-hold test has enough samples
  const hist = flow.get('sd:histMin') || [];
  hist.push({ ts: now, h });
  const winStart = now - 12 * 60 * 1000;
  while (hist.length && hist[0].ts < winStart) hist.shift();
  flow.set('sd:histMin', hist);

  const cur = flow.get('sd:cur');
  if (cur && s === 'RUNNING') {
    cur.samples.push({ t, h });
    if (cur.samples.length > 480) cur.samples.shift();
    flow.set('sd:cur', cur);
  }

  // --- device rules ---------------------------------------------------
  // 10 continuous minutes at or under 45 % RH, only after 15 min running
  const dryHold = hist.filter(x => x.h <= 45).length >= 120;
  const runningLong = (now - (flow.get('sd:startedAt') || 0)) >= 15 * 60 * 1000;
  // latch: never re-publish STOP on every 5 s packet if the device lags.
  // over-temp uses a short 30 s latch because it is a safety cutoff.
  const latch = flow.get('sd:autoStopAt') || 0;
  const otLatch = flow.get('sd:overTempAt') || 0;
  let cmd = null, endReason = null;
  if (s === 'RUNNING') {
    if (t >= 45 && now - otLatch > 30000) { cmd = 'STOP'; endReason = 'over_temp'; }
    else if (runningLong && dryHold && now - latch > 120000) { cmd = 'STOP'; endReason = 'dry'; }
  }
  if (cmd) {
    if (endReason === 'over_temp') flow.set('sd:overTempAt', now);
    else flow.set('sd:autoStopAt', now);
    pushMq(cmd);
    flow.set('sd:reason', endReason);
    flow.set('sd:state', 'DONE');
    flow.set('sd:fan', 0);
    flow.set('sd:remain', 0);
    flow.set('sd:startedAt', 0);
    finalize('DONE', endReason);
    pushUi('state', { state: 'DONE', reason: endReason, duration_min: dm, remain_s: 0, fan: 0 });
    pushHistory();
    out.push({ notify: { kind: endReason === 'over_temp' ? 'warn' : 'done',
      text: endReason === 'over_temp' ? REASONS.over_temp : 'Auto-stopped — RH held at or under 45 % for 10 min' } });
  }

  pushUi('telemetry', {
    t, h, fan: f || 0, state: flow.get('sd:state'),
    duration_min: flow.get('sd:dur'), remain_s: flow.get('sd:remain'),
    rssi, uptime_s, reason: flow.get('sd:reason')
  });
  return out;
}

return null;`

const fnCmd = `// Smart Shoe Dryer — command handler
// Input: { cmd:'START'|'START N'|'STOP'|'SCHEDULE_SET', schedule? }
// Server-side rate limit: 6 commands per rolling minute.

const PREFIX = '${PREFIX}';
const text = String(msg.cmd || '').trim();
const now = Date.now();
const out = [];

if (text === 'SCHEDULE_SET') {
  const list = Array.isArray(msg.schedule) ? msg.schedule : [];
  flow.set('sd:schedule', list);
  return [{ ui: { kind: 'ack', ok: true, text: 'Schedule saved · ' + list.length + ' slot' + (list.length === 1 ? '' : 's') } }];
}

// Riwayat sesi tidak dikirim ulang saat halaman dibuka, jadi template minta
// sekali saat mount: tanpa ini History tetap kosong sampai ada siklus baru.
if (text === 'HISTORY_GET') {
  return [{ ui: { kind: 'history', sessions: flow.get('sd:sessions') || [] } }];
}

const m = text.match(/^(START)(?:\\s+(\\d+))?$/i);
if (!m && text !== 'STOP') {
  // jangan hitung rate-limit untuk pesan yang bukan perintah (passthru/echo)
  return [{ ui: { kind: 'ack', ok: false, text: 'Unknown command' } }];
}

const log = (flow.get('sd:cmdLog') || []).filter(x => now - x < 60000);
if (log.length >= 6) {
  return [{ ui: { kind: 'ack', ok: false, text: 'Rate limited — 6 commands per minute' } }];
}
log.push(now);
flow.set('sd:cmdLog', log);

if (m) {
  const mins = m[2] ? parseInt(m[2], 10) : 90;
  if (mins < 5 || mins > 180) {
    return [{ ui: { kind: 'ack', ok: false, text: 'Duration must be 5–180 min' } }];
  }
  if (flow.get('sd:state') === 'RUNNING') {
    return [{ ui: { kind: 'ack', ok: false, text: 'Already running — stop first' } }];
  }
  flow.set('sd:dur', mins);
  flow.set('sd:remain', mins * 60);
  flow.set('sd:startedAt', now);
  flow.set('sd:autoStopAt', 0);
  flow.set('sd:overTempAt', 0);
  flow.set('sd:fan', 1);
  flow.set('sd:state', 'RUNNING');
  flow.set('sd:reason', 'boot');
  flow.set('sd:peakT', null);
  flow.set('sd:cur', { id: now, start: now, plannedMin: mins, startRh: flow.get('sd:lastH'), samples: [] });
  out.push({ topic: PREFIX + '/cmd', payload: 'START ' + mins, qos: 1, retain: false });
  out.push({ ui: { kind: 'ack', ok: true, text: 'Start sent · ' + mins + ' min' } });
  return out;
}
if (text === 'STOP') {
  flow.set('sd:fan', 0);
  flow.set('sd:state', 'IDLE');
  flow.set('sd:remain', 0);
  flow.set('sd:startedAt', 0);
  flow.set('sd:reason', 'manual');
  out.push({ topic: PREFIX + '/cmd', payload: 'STOP', qos: 1, retain: false });
  out.push({ ui: { kind: 'ack', ok: true, text: 'Stop sent' } });
  return out;
}
return [{ ui: { kind: 'ack', ok: false, text: 'Unknown command' } }];`

const fnSched = `// Smart Shoe Dryer — weekly scheduler (cron tick every 60 s)
const PREFIX = '${PREFIX}';
const schedule = flow.get('sd:schedule') || [];
const now = new Date();
const dow = (now.getDay() + 6) % 7; // Mon=0 … Sun=6
const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
const stamp = dow + ' ' + hhmm;
if (flow.get('sd:lastFired') === stamp) return null;
const due = schedule.find(e => e.on && Number(e.dow) === dow && e.time === hhmm);
if (!due) return null;
flow.set('sd:lastFired', stamp);

const out = [];
if (flow.get('sd:online') === true) {
  flow.set('sd:dur', due.min);
  flow.set('sd:remain', due.min * 60);
  flow.set('sd:startedAt', Date.now());
  flow.set('sd:autoStopAt', 0);
  flow.set('sd:overTempAt', 0);
  flow.set('sd:fan', 1);
  flow.set('sd:state', 'RUNNING');
  flow.set('sd:reason', 'boot');
  flow.set('sd:peakT', null);
  flow.set('sd:cur', { id: Date.now(), start: Date.now(), plannedMin: due.min, startRh: flow.get('sd:lastH'), samples: [] });
  out.push({ topic: PREFIX + '/cmd', payload: 'START ' + due.min, qos: 1, retain: false });
  out.push({ ui: { kind: 'ack', ok: true, text: 'Scheduled start · ' + due.min + ' min' } });
  out.push({ notify: { kind: 'sched', text: 'Scheduled start · ' + due.min + ' min' } });
} else {
  out.push({ ui: { kind: 'schedule', queued: true } });
  out.push({ ui: { kind: 'ack', ok: false, text: 'Scheduled run skipped — device offline' } });
  out.push({ notify: { kind: 'offline', text: 'Scheduled slot skipped — device offline' } });
}
return out;`

const fnNotify = `// Smart Shoe Dryer — optional Telegram bridge
// Set env vars SD_TELEGRAM_TOKEN and SD_TELEGRAM_CHAT (bot token + chat id).
// With either unset this node no-ops, so the flow runs without credentials.
const token = env.get('SD_TELEGRAM_TOKEN');
const chat = env.get('SD_TELEGRAM_CHAT');
if (!token || !chat || !msg.notify) return null;

const n = msg.notify;
const icon = { fault: '⛔', warn: '⚠️', offline: '📴', sched: '⏰', done: '✅' }[n.kind] || 'ℹ️';
msg.url = 'https://api.telegram.org/bot' + token + '/sendMessage';
msg.method = 'POST';
msg.headers = { 'content-type': 'application/json' };
msg.payload = {
  chat_id: chat,
  text: icon + ' Shoe dryer · ' + (n.text || n.kind),
  disable_web_page_preview: true
};
return msg;`

const swJs = `const OFFLINE = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Shoe Dryer · offline</title><style>html,body{margin:0;height:100%;background:#04060D;color:#EAF1FC;font:16px/1.5 system-ui,sans-serif;display:grid;place-items:center}main{text-align:center;padding:24px;max-width:420px}b{display:block;font-size:1.35rem;margin-bottom:8px}p{color:#93A2B8;margin:0 0 18px}a{display:inline-block;padding:10px 16px;border-radius:10px;background:#5CE1FF;color:#04121A;text-decoration:none;font-weight:600}</style><main><b>Console offline</b><p>Node-RED is unreachable, so there is no live sensor data to show. Start the flow, then retry.</p><a href="">Retry</a></main></html>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } })));
});`

const manifest = {
  name: 'Smart Shoe Dryer',
  short_name: 'Shoe Dryer',
  description: 'Live chamber console for the ESP32 shoe dryer.',
  id: '/ui/chamber',
  start_url: '/ui/chamber',
  scope: '/',
  display: 'standalone',
  background_color: '#04060D',
  theme_color: '#04060D',
  orientation: 'any',
  icons: [
    { src: '/sd/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/sd/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
  ],
  shortcuts: [
    { name: 'Session history', url: '/ui/chamber?view=history' },
    { name: 'Device health', url: '/ui/chamber?view=health' }
  ]
}

const fnAsset = `// Smart Shoe Dryer — PWA endpoints (/sd/manifest.webmanifest, /sd/sw.js, /sd/icon-*.png)
const ICONS = ${JSON.stringify(icons)};
const SW = ${JSON.stringify(swJs)};
const MANIFEST = ${JSON.stringify(JSON.stringify(manifest))};

if (!msg.req || !msg.req.params) return null;
const asset = String(msg.req.params.asset || '');
const noStore = { 'cache-control': 'no-store' };

if (asset === 'manifest.webmanifest') {
  msg.headers = Object.assign({ 'content-type': 'application/manifest+json; charset=utf-8' }, noStore);
  msg.payload = MANIFEST;
  return msg;
}
if (asset === 'sw.js') {
  msg.headers = Object.assign({
    'content-type': 'application/javascript; charset=utf-8',
    'service-worker-allowed': '/'
  }, noStore);
  msg.payload = SW;
  return msg;
}
const m = asset.match(/^icon-(192|512)\\.png$/);
if (m) {
  msg.headers = { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' };
  msg.payload = Buffer.from(ICONS[m[1]], 'base64');
  return msg;
}
msg.statusCode = 404;
msg.headers = { 'content-type': 'text/plain; charset=utf-8' };
msg.payload = 'not found';
return msg;`

const nodes = [
  { id: 'cfg-ui-base', type: 'ui-base', name: 'Smart Shoe Dryer', path: '/ui', includeClientData: true, acceptsClientConfig: ['ui-notification', 'ui-control'] },
  { id: 'cfg-theme', type: 'ui-theme', name: 'Shoe Dryer Theme',
    colors: { surface: '#0B1220', primary: '#5CE1FF', bgPage: '#04060D', groupBg: 'transparent', groupOutline: 'transparent' },
    sizes: { density: 'default', pagePadding: '0px', groupGap: '0px', groupBorderRadius: '0px', widgetGap: '0px' } },
  { id: 'cfg-page', type: 'ui-page', name: 'Chamber', ui: 'cfg-ui-base', path: 'chamber', layout: 'flex', theme: 'cfg-theme',
    breakpoints: [
      { name: 'Default', px: 0, cols: 3 }, { name: 'Tablet', px: 576, cols: 6 },
      { name: 'Small Desktop', px: 768, cols: 9 }, { name: 'Desktop', px: 1024, cols: 12 }
    ] },
  { id: 'grp-main', type: 'ui-group', name: 'main', ui: 'cfg-ui-base', path: 'main', page: 'cfg-page', layout: 'flex', width: 12, height: 24, visible: 'true', disabled: 'false' },

  { id: 'cfg-mqtt', type: 'mqtt-broker', name: 'Mosquitto lokal 1883', broker: '127.0.0.1', port: '1883',
    clientid: 'node-red-shoedryer', usetls: false, compatmode: true, keepalive: '60', cleansession: true,
    // tanpa last-will: topik <prefix>/status itu milik ESP32 (LWT-nya sendiri).
    // Kalau Node-RED pasang will di topik yang sama, retained "offline" bisa menimpa status device.
    willTopic: '', willMsg: '', willQos: '0', willRetain: false },

  { id: 'in-telemetry', type: 'mqtt in', name: 'telemetry', topic: PREFIX + '/telemetry', qos: '1', datatype: 'auto', broker: 'cfg-mqtt', nl: false, rap: true, rh: false },
  { id: 'in-state', type: 'mqtt in', name: 'state (retained)', topic: PREFIX + '/state', qos: '1', datatype: 'auto', broker: 'cfg-mqtt', nl: false, rap: true, rh: true },
  { id: 'in-status', type: 'mqtt in', name: 'status / LWT', topic: PREFIX + '/status', qos: '1', datatype: 'auto', broker: 'cfg-mqtt', nl: false, rap: true, rh: true },
  { id: 'out-cmd', type: 'mqtt out', name: 'cmd → device', topic: PREFIX + '/cmd', qos: '1', retain: false, broker: 'cfg-mqtt' },

  { id: 'inj-sim', type: 'inject', name: 'sim telemetry 5s (OFF)', props: [{ p: 'payload' }, { p: 'topic', vt: 'str' }], d: true,
    repeat: '5', crontab: '', once: false, onceDelay: 0.5, topic: PREFIX + '/telemetry', payloadType: 'JSON',
    payload: JSON.stringify({ t: 26.4, h: 71.0, fan: 1, state: 'RUNNING', duration_min: 90, remain_s: 4020, rssi: -61, uptime_s: 2410 }) },
  { id: 'inj-will', type: 'inject', name: 'seed online @ deploy (sim, OFF)', props: [{ p: 'payload' }, { p: 'topic', vt: 'str' }], d: true,
    repeat: '', crontab: '', once: true, onceDelay: 1.0, topic: PREFIX + '/status', payload: 'online', payloadType: 'str' },
  { id: 'inj-sched', type: 'inject', name: 'schedule tick 60s', props: [{ p: 'payload' }],
    repeat: '60', crontab: '', once: true, onceDelay: 3.0, topic: '', payload: '', payloadType: 'date' },

  { id: 'fn-read', type: 'function', name: 'state machine · history · rules', func: fnRead, outputs: 1, noerr: 0 },
  { id: 'sw-routeA', type: 'switch', name: 'ui vs rest', property: 'ui', propertyType: 'msg',
    rules: [{ t: 'nnull' }, { t: 'else' }], outputall: false, outputs: 2, checkall: 'true' },
  { id: 'sw-routeN', type: 'switch', name: 'notify vs mqtt', property: 'notify', propertyType: 'msg',
    rules: [{ t: 'nnull' }, { t: 'else' }], outputall: false, outputs: 2, checkall: 'true' },
  { id: 'tmpl-shell', type: 'ui-template', name: 'Shoe Dryer console', group: 'grp-main', width: 12, height: 24, order: 0,
    // JANGAN resend/store pesan keluar: widget ini mengirim perintah START/STOP,
    // dan D2 akan memutar ulang pesan terakhir setiap refresh kalau flag ini nyala
    // (pernah bikin siklus 5 menit jalan sendiri tiap halaman dibuka).
    format: tpl, templateScope: 'local', className: '', storeOutMessages: false, passthru: false, resendOnRefresh: false },
  // Dashboard 2.0 membungkus group dalam kartu (padding/border) dan mengunci tinggi widget
  // dalam baris grid, jadi template 135 KB itu selalu kena inner-scroll + lebar tetap.
  // Node ini menyuntik <style> level halaman (templateScope 'page:style') untuk melepas bungkus itu.
  { id: 'style-page', type: 'ui-template', name: 'layout · full-bleed (page style)', page: 'cfg-page',
    format: PAGE_FIX_CSS, templateScope: 'page:style', className: '', passthru: false, storeOutMessages: false, resendOnRefresh: false },
  { id: 'fn-cmd', type: 'function', name: 'command handler · rate limit', func: fnCmd, outputs: 1, noerr: 0 },
  { id: 'sw-routeB', type: 'switch', name: 'ack vs mqtt',
    property: 'ui.kind', propertyType: 'msg',
    rules: [{ t: 'eq', v: 'history', vt: 'str' }, { t: 'nnull' }, { t: 'else' }],
    outputall: false, outputs: 3, checkall: 'false' },
  { id: 'ntfy-cmd', type: 'ui-notification', name: 'command toast', ui: 'cfg-ui-base', position: 'top right',
    colorDefault: true, color: null, displayTime: '4', showCountdown: true, allowDismiss: true,
    dismissText: 'Dismiss', allowConfirm: false, confirmText: 'Confirm', showInput: false, inputType: 'text', inputLabel: '', raw: true, className: '' },
  { id: 'fn-sched', type: 'function', name: 'weekly scheduler', func: fnSched, outputs: 1, noerr: 0 },
  { id: 'sw-routeC', type: 'switch', name: 'sched ui vs mqtt', property: 'ui', propertyType: 'msg',
    rules: [{ t: 'nnull' }, { t: 'else' }], outputall: false, outputs: 2, checkall: 'true' },

  { id: 'fn-notify', type: 'function', name: 'telegram bridge (optional)', func: fnNotify, outputs: 1, noerr: 0 },
  { id: 'req-tg', type: 'http request', name: 'telegram sendMessage', method: 'POST', ret: 'obj', paytoqs: 'ignore',
    url: '', tls: '', persist: false, proxy: '', insecureHTTPParser: false, authType: '', senderr: false, headers: [] },
  { id: 'dbg-tg', type: 'debug', name: 'telegram reply', active: true, tosidebar: true, console: false, tostatus: false, complete: 'true' },
  { id: 'catch-tg', type: 'catch', name: 'telegram errors', scope: ['req-tg'], uncaught: false },

  { id: 'in-asset', type: 'http in', name: 'GET /sd/:asset', url: '/sd/:asset', method: 'get', upload: false, swaggerDoc: '' },
  { id: 'fn-asset', type: 'function', name: 'PWA manifest · sw · icons', func: fnAsset, outputs: 1, noerr: 0 },
  { id: 'out-asset', type: 'http response', name: 'asset response', statusCode: '', headers: {} }
]

const wiring = [
  ['in-telemetry', 'fn-read'], ['in-state', 'fn-read'], ['in-status', 'fn-read'],
  ['inj-sim', 'fn-read'], ['inj-will', 'fn-read'],
  ['fn-read', 'sw-routeA'],
  ['tmpl-shell', 'fn-cmd'], ['fn-cmd', 'sw-routeB'],
  ['inj-sched', 'fn-sched'], ['fn-sched', 'sw-routeC'],
  ['fn-notify', 'req-tg'], ['req-tg', 'dbg-tg'],
  ['in-asset', 'fn-asset'], ['fn-asset', 'out-asset']
]

for (const n of nodes) if (!n.wires) n.wires = [[]]
for (const [src, dst] of wiring) {
  const s = nodes.find(n => n.id === src)
  if (!s) throw new Error('missing ' + src)
  if (!s.wires[0].includes(dst)) s.wires[0].push(dst)
}

const byId = id => {
  const n = nodes.find(x => x.id === id)
  if (!n) throw new Error('missing node ' + id)
  return n
}
byId('sw-routeA').wires = [['tmpl-shell'], ['sw-routeN']]
byId('sw-routeN').wires = [['fn-notify'], ['out-cmd']]
byId('sw-routeB').wires = [['tmpl-shell'], ['ntfy-cmd'], ['out-cmd']]
byId('sw-routeC').wires = [['tmpl-shell'], ['out-cmd']]
byId('catch-tg').wires = [['dbg-tg']]
byId('in-asset').wires = [['fn-asset']]

for (const id of ['cfg-ui-base', 'cfg-theme', 'cfg-page', 'grp-main', 'cfg-mqtt']) delete byId(id).wires
for (const id of ['dbg-tg', 'out-asset', 'style-page']) byId(id).wires = []

// editor layout
const cols = 5
nodes.forEach((n, i) => { n.x = 80 + (i % cols) * 280; n.y = 80 + Math.floor(i / cols) * 180 })

// tab + z so the file is deploy-ready (Node-RED menolak flow tanpa tab)
const tab = { id: 'tab_sd', type: 'tab', label: 'Smart Shoe Dryer', disabled: false, info: '' }
for (const n of nodes) if (!n.z) n.z = 'tab_sd'
nodes.unshift(tab)

fs.mkdirSync(path.join(dir, '..', 'flow'), { recursive: true })
fs.writeFileSync(path.join(dir, '..', 'flow', 'flow.json'), JSON.stringify({ nodes, flows: [] }, null, 2))
console.log('flow.json written · nodes:', nodes.length, '· template:', tpl.length, '· telegram:', !!fnNotify.length, '· sw:', swJs.length)