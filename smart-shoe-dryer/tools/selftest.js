// Zero-dependency self test for the exported flow.
// Usage: node tools/selftest.js
const fs = require('fs')
const path = require('path')

const flowPath = path.join(__dirname, '..', 'flow', 'flow.json')
const flowJson = JSON.parse(fs.readFileSync(flowPath, 'utf8'))
const P = 'shoedryer/esp32-01'
let pass = 0
let fail = 0

function check (name, cond, detail) {
  if (cond) { pass++; console.log('  PASS  ' + name) } else { fail++; console.log('  FAIL  ' + name + (detail ? '  → ' + detail : '')) }
}
function section (title) { console.log('\n' + title) }

const get = id => flowJson.nodes.find(n => n.id === id)
function makeFlow () {
  const store = new Map()
  return { get: k => store.get(k), set: (k, v) => store.set(k, v), _store: store }
}
function runFn (id, msg, flow, envMap) {
  const node = { status () {}, warn () {}, error () {} }
  const env = { get: k => (envMap || {})[k] }
  const f = new Function('msg', 'flow', 'node', 'context', 'global', 'env', get(id).func)
  return f(msg, flow, node, { global: { get () {}, set () {} } }, { get () {}, set () {} }, env)
}
const collect = r => (Array.isArray(r) ? r : r ? [r] : [])

/* ── structure ───────────────────────────────────────────────── */
section('Structure')
check('flow.json parses and has 30 nodes', flowJson.nodes.length === 30, 'got ' + flowJson.nodes.length)
const ids = flowJson.nodes.map(n => n.id)
check('no duplicate node ids', new Set(ids).size === ids.length)
const bad = []
for (const n of flowJson.nodes) for (const w of n.wires || []) for (const t of w) if (!ids.includes(t)) bad.push(n.id + '->' + t)
check('every wire target exists', bad.length === 0, bad.join(', '))
const switches = flowJson.nodes.filter(n => n.type === 'switch')
check('switch ports/rules match outputs', switches.every(n => n.wires.length === n.outputs && n.rules.length === n.outputs),
  switches.map(n => n.id + ':' + n.wires.length + '/' + n.outputs).join(', '))
const required = ['cfg-ui-base', 'cfg-theme', 'cfg-page', 'grp-main', 'cfg-mqtt', 'in-telemetry', 'in-state', 'in-status', 'out-cmd',
  'inj-sim', 'inj-will', 'inj-sched', 'fn-read', 'fn-cmd', 'fn-sched', 'fn-notify', 'req-tg',
  'sw-routeA', 'sw-routeN', 'sw-routeB', 'sw-routeC', 'tmpl-shell', 'ntfy-cmd',
  'in-asset', 'fn-asset', 'out-asset', 'dbg-tg', 'catch-tg']
check('all required nodes present', required.every(id => ids.includes(id)), required.filter(id => !ids.includes(id)).join(', '))
const tpl = get('tmpl-shell').format
check('template has template/script/style blocks', tpl.includes('<template>') && tpl.includes('<script>') && tpl.includes('<style>'))
check('template renders 4 views', ['hero', 'twin', 'history', 'health'].every(v => tpl.includes("view==='" + v + "'")))
check('template carries phase-3 features', ['paletteOpen', 'exportCsv', 'snapshot', 'badges', 'setTheme'].every(k => tpl.includes(k)))
check('no invalid "nonnull" switch rule', !JSON.stringify(flowJson).includes('nonnull'))
check('mqtt nodes reference the broker config', flowJson.nodes.filter(n => /^mqtt /.test(n.type)).every(n => ids.includes(n.broker)))
check('page/group/theme references resolve', get('cfg-page').ui === 'cfg-ui-base' && get('cfg-page').theme === 'cfg-theme' &&
  get('grp-main').ui === 'cfg-ui-base' && get('grp-main').page === 'cfg-page')

/* ── fn-read: sessions, rules, notifications ─────────────────── */
section('fn-read · state machine, 10-min dry hold, latch')
{
  const flow = makeFlow()
  let out = collect(runFn('fn-read', { topic: P + '/status', payload: 'online' }, flow))
  check('status online → ui.status', out.some(m => m.ui && m.ui.kind === 'status' && m.ui.value === 'online'))

  out = collect(runFn('fn-read', { topic: P + '/state', payload: JSON.stringify({ state: 'RUNNING', fan: 1, duration_min: 60, remain_s: 3600, reason: 'boot' }) }, flow))
  check('RUNNING state starts a session and arms the clock', !!flow.get('sd:cur') && Number.isFinite(flow.get('sd:startedAt')))
  check('retained state on first sight sends no notify', !out.some(m => m.notify))

  flow.set('sd:startedAt', Date.now() - 20 * 60 * 1000)
  const msgs = []
  for (let i = 0; i < 125; i++) {
    msgs.push(...collect(runFn('fn-read', { topic: P + '/telemetry', payload: { t: 28, h: 44, fan: 1, state: 'RUNNING', duration_min: 60, remain_s: 3600 - i * 5, rssi: -60, uptime_s: 2000 } }, flow)))
  }
  const stops = msgs.filter(m => m.topic === P + '/cmd')
  const notes = msgs.filter(m => m.notify)
  const hist = msgs.filter(m => m.ui && m.ui.kind === 'history')
  const sessions = hist.length ? hist[hist.length - 1].ui.sessions : []
  check('10 min at ≤45 % RH publishes exactly one STOP', stops.length === 1 && stops[0].payload === 'STOP', 'got ' + stops.length)
  check('auto-stop emits one done notification', notes.length === 1 && notes[0].notify.kind === 'done')
  check('session recorded with reason dry', sessions.length === 1 && sessions[0].endReason === 'dry')
  check('session keeps ≤120 samples', sessions[0] && sessions[0].samples.length <= 120, sessions[0] && String(sessions[0].samples.length))
  const extra = []
  for (let i = 0; i < 5; i++) extra.push(...collect(runFn('fn-read', { topic: P + '/telemetry', payload: { t: 28, h: 44, fan: 1, state: 'RUNNING', duration_min: 60, remain_s: 3000, rssi: -60, uptime_s: 3000 } }, flow)))
  check('latch blocks repeat STOP while device lags', extra.filter(m => m.topic === P + '/cmd').length === 0)

  collect(runFn('fn-read', { topic: P + '/state', payload: JSON.stringify({ state: 'RUNNING', fan: 1, duration_min: 90, remain_s: 5000, reason: 'boot' }) }, flow))
  const ot = collect(runFn('fn-read', { topic: P + '/telemetry', payload: { t: 46.2, h: 60, fan: 1, state: 'RUNNING', duration_min: 90, remain_s: 4000, rssi: -60, uptime_s: 3100 } }, flow))
  check('45 °C cutoff publishes STOP', ot.some(m => m.topic === P + '/cmd' && m.payload === 'STOP'))
  check('over-temp notifies as warning', ot.some(m => m.notify && m.notify.kind === 'warn'))

  const fault = collect(runFn('fn-read', { topic: P + '/state', payload: JSON.stringify({ state: 'FAULT', fan: 0, duration_min: 90, remain_s: 0, reason: 'sensor_fail' }) }, flow))
  check('FAULT transition notifies as fault', fault.some(m => m.notify && m.notify.kind === 'fault'))
}

/* ── fn-cmd ─────────────────────────────────────────────────── */
section('fn-cmd · commands, duplicate guard, rate limit')
{
  const flow = makeFlow()
  let out = collect(runFn('fn-cmd', { cmd: 'START 60' }, flow))
  check('START 60 publishes the exact MQTT payload', out.some(m => m.topic === P + '/cmd' && m.payload === 'START 60'))
  check('START 60 returns ok ack', out.some(m => m.ui && m.ui.ok === true))
  out = collect(runFn('fn-cmd', { cmd: 'START 90' }, flow))
  check('duplicate START is rejected', out.some(m => m.ui && m.ui.ok === false && /Already running/.test(m.ui.text)))

  out = collect(runFn('fn-cmd', { cmd: 'START 999' }, flow))
  check('out-of-range duration rejected', out.some(m => m.ui && m.ui.ok === false))

  flow.set('sd:state', 'IDLE')
  flow.set('sd:cmdLog', [])
  const texts = []
  for (let i = 0; i < 7; i++) texts.push(...collect(runFn('fn-cmd', { cmd: 'STOP' }, flow)).filter(m => m.ui).map(m => m.ui.text))
  check('7th command in a minute is rate limited', texts.some(t => /Rate limited/.test(t)), texts.join(' | '))

  flow.set('sd:cmdLog', [])
  out = collect(runFn('fn-cmd', { cmd: 'STOP' }, flow))
  check('STOP publishes STOP', out.some(m => m.topic === P + '/cmd' && m.payload === 'STOP'))

  out = collect(runFn('fn-cmd', { cmd: 'SCHEDULE_SET', schedule: [{ id: 'a', dow: 0, time: '21:00', min: 90, on: true }] }, flow))
  check('SCHEDULE_SET stores slots and acks', (flow.get('sd:schedule') || []).length === 1 && out.some(m => m.ui && m.ui.kind === 'ack'))
}

/* ── fn-sched ───────────────────────────────────────────────── */
section('fn-sched · weekly cron')
{
  const flow = makeFlow()
  const now = new Date()
  const dow = (now.getDay() + 6) % 7
  const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
  flow.set('sd:schedule', [{ id: 's', dow, time: hhmm, min: 60, on: true }])
  flow.set('sd:lastFired', null)
  flow.set('sd:online', true)
  let out = collect(runFn('fn-sched', {}, flow))
  check('online slot publishes START', out.some(m => m.topic === P + '/cmd' && m.payload === 'START 60'))
  check('online slot notifies', out.some(m => m.notify && m.notify.kind === 'sched'))
  out = collect(runFn('fn-sched', {}, flow))
  check('same minute does not fire twice', out.length === 0)

  flow.set('sd:lastFired', null)
  flow.set('sd:online', false)
  out = collect(runFn('fn-sched', {}, flow))
  check('offline slot publishes no command', !out.some(m => m.topic))
  check('offline slot raises queued warning + notify', out.some(m => m.ui && m.ui.kind === 'schedule' && m.ui.queued) && out.some(m => m.notify && m.notify.kind === 'offline'))
}

/* ── fn-notify + assets ─────────────────────────────────────── */
section('fn-notify · optional Telegram')
{
  check('no env vars → no-op', runFn('fn-notify', { notify: { kind: 'done', text: 'x' } }, makeFlow(), {}) === null)
  const tg = runFn('fn-notify', { notify: { kind: 'done', text: 'test' } }, makeFlow(), { SD_TELEGRAM_TOKEN: '123:abc', SD_TELEGRAM_CHAT: '-100' })
  check('env vars → Telegram sendMessage', !!tg && tg.url === 'https://api.telegram.org/bot123:abc/sendMessage' && tg.payload.chat_id === '-100')
}

section('PWA endpoints')
{
  const flow = makeFlow()
  const man = runFn('fn-asset', { req: { params: { asset: 'manifest.webmanifest' } } }, flow)
  let m = null
  try { m = JSON.parse(man.payload) } catch (e) {}
  check('manifest is valid JSON', !!m)
  check('manifest has 192 + 512 icons', !!m && m.icons.some(i => i.sizes === '192x192') && m.icons.some(i => i.sizes === '512x512'))
  check('manifest starts at the dashboard', !!m && m.start_url === '/ui/chamber')

  const sw = runFn('fn-asset', { req: { params: { asset: 'sw.js' } } }, flow)
  check('service worker served with root scope header', sw.headers['service-worker-allowed'] === '/' && /javascript/.test(sw.headers['content-type']))
  check('service worker is not empty', typeof sw.payload === 'string' && sw.payload.length > 500)

  const icon = runFn('fn-asset', { req: { params: { asset: 'icon-192.png' } } }, flow)
  check('192 icon is a real PNG', Buffer.isBuffer(icon.payload) && icon.payload.slice(1, 4).toString() === 'PNG' && icon.payload.length > 1000)
  const miss = runFn('fn-asset', { req: { params: { asset: 'nope.txt' } } }, flow)
  check('unknown asset returns 404', miss.statusCode === 404)
}

/* ── routing ────────────────────────────────────────────────── */
section('Routing (Node-RED switch semantics)')
{
  function switchOut (id, msg) {
    const n = get(id)
    const prop = n.property.split('.').reduce((o, k) => (o == null ? undefined : o[k]), msg)
    let matched = false
    const outs = []
    n.rules.forEach((r, i) => {
      if (matched && n.checkall !== 'true') return
      const ok = r.t === 'nnull' ? (prop !== undefined && prop !== null)
        : r.t === 'eq' ? String(prop) === String(r.v)
          : r.t === 'else' ? !matched : false
      if (ok) { matched = true; outs.push(n.wires[i][0]) }
    })
    return outs
  }
  const route = msg => {
    const a = switchOut('sw-routeA', msg)
    return a.includes('sw-routeN') ? switchOut('sw-routeN', msg) : a
  }
  check('ui message → template only', route({ ui: { kind: 'telemetry' } }).join() === 'tmpl-shell')
  check('notify message → Telegram only', route({ notify: { kind: 'done' } }).join() === 'fn-notify')
  check('plain command → MQTT only', route({ topic: 'x', payload: 'STOP' }).join() === 'out-cmd')
  check('console never replays commands on refresh', get('tmpl-shell').resendOnRefresh === false && get('tmpl-shell').passthru === false && get('tmpl-shell').storeOutMessages === false)
  check('notify never reaches the cmd topic', !route({ notify: { kind: 'done' } }).includes('out-cmd'))

  // command replies: ack → toast, history snapshot → widget, raw command → mqtt
  check('ack reply → toast only', switchOut('sw-routeB', { ui: { kind: 'ack', ok: true } }).join() === 'ntfy-cmd')
  check('history reply → template', switchOut('sw-routeB', { ui: { kind: 'history', sessions: [] } }).join() === 'tmpl-shell')
  check('history reply never toasts', !switchOut('sw-routeB', { ui: { kind: 'history', sessions: [] } }).includes('ntfy-cmd'))
  check('raw command from widget → mqtt', switchOut('sw-routeB', { topic: 'x', payload: 'STOP' }).join() === 'out-cmd')
  check('command handler answers HISTORY_GET', /HISTORY_GET/.test(get('fn-cmd').func) && /kind: 'history'/.test(get('fn-cmd').func))
}

console.log('\n' + (fail === 0 ? 'ALL CHECKS PASSED' : 'FAILURES: ' + fail) + '  (' + pass + ' passed)')
process.exit(fail === 0 ? 0 : 1)