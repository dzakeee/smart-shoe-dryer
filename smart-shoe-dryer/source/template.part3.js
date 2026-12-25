<script>
export default {
  name: 'ShoeDryerConsole',
  data () {
    return {
      view: 'hero',
      loading: true,
      status: 'unknown',
      tel: { t: null, h: null, fan: 0, state: 'IDLE', duration_min: null, remain_s: null, rssi: null, uptime_s: null, at: 0 },
      devState: null,
      reason: null,
      lastSeen: 0,
      lastStatusAt: 0,
      hist: [],
      rssiHist: [],
      shown: { t: null, h: null },
      range: '15m',
      ranges: [{ id: '15m', label: '15 min' }, { id: '1h', label: '1 h' }, { id: '24h', label: '24 h' }],
      theme: 'aurora',
      accent: '#5CE1FF',
      reduceMotion: false,
      now: Date.now(),
      holding: false,
      holdPct: 0,
      holdTimer: null,
      holdRaf: null,
      selectedMin: 90,
      customMin: null,
      preset: 'sneakers',
      presets: [
        { id: 'canvas', name: 'Canvas', min: 60, d: 'M3 12c0-3 2-5 5-5h10c1.4 0 2.4 1 2.4 2.3 0 1-.6 1.8-1.6 2.1L14 13.4V15H3Z' },
        { id: 'sneakers', name: 'Sneakers', min: 90, d: 'M3 13c0-4 2.4-6.4 5.6-6.4 2 0 2.6 1.6 4.6 2.6l5 2.4c1.6.8 2.2 1.6 2.2 2.6 0 .9-.7 1.4-1.8 1.4H3Z' },
        { id: 'boots', name: 'Boots', min: 120, d: 'M3 15V6h4.4v5.6H13c3 0 5 1.2 5 3.2 0 .9-.7 1.4-1.8 1.4H3Z' }
      ],
      lastCycleMin: null,
      lastReason: null,
      lastEnded: null,
      lastEndRh: null,
      lastPeakTemp: null,
      session: null,
      peakTemp: null,
      settingsOpen: false,
      toasts: [],
      toastId: 0,
      hover: null,
      chartW: 800,
      blink: false,
      faultCount: 0,
      sessions: [],
      picked: [],
      schedule: [],
      weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      queued: false,
      themeList: [
        { id: 'aurora', label: 'Aurora', preview: 'linear-gradient(135deg,#04060D,#1E6BFF 60%,#00D7E8)' },
        { id: 'cyber', label: 'Neon cyberpunk', preview: 'linear-gradient(135deg,#06000F,#FF2BD1 60%,#B6FF2E)' },
        { id: 'light', label: 'Minimal light', preview: 'linear-gradient(135deg,#F2F5FA,#FFFFFF 60%,#9CC2E8)' },
        { id: 'oled', label: 'OLED black', preview: 'linear-gradient(135deg,#000,#000 55%,#2A2A2A)' }
      ],
      accents: ['#5CE1FF', '#46E0A7', '#FFB23E', '#FF5A3C', '#C08BFF', '#F2F5FA'],
      guest: false,
      chimeOn: true,
      audioCtx: null,
      paletteOpen: false,
      palQuery: '',
      palIndex: 0,
      shortcutsOpen: false,
      log: [],
      logId: 0,
      watts: 45,
      tariff: 0.15,
      notifyPerm: 'default',
      pwaState: '—',
      ro: null
    }
  },
  computed: {
    REASONS () {
      return {
        boot: 'Powered on, no cycle running',
        manual: 'Stopped by hand',
        timer: 'Timer complete',
        dry: 'Dry — humidity reached target',
        over_temp: 'Safety cutoff at 45 °C',
        sensor_fail: 'Sensor unreadable'
      }
    },
    SHORT () { return { boot: 'boot', manual: 'manual', timer: 'timer', dry: 'dry', over_temp: 'over-temp', sensor_fail: 'sensor' } },
    state () {
      const s = this.devState || this.tel.state || 'IDLE'
      return ['IDLE', 'RUNNING', 'DONE', 'FAULT'].includes(s) ? s : 'IDLE'
    },
    stateClass () { return 'is-' + this.state.toLowerCase() },
    stateColor1 () { return { RUNNING: '#46DDF6', DONE: '#FFC24D', FAULT: '#FF7A45', IDLE: '#54627A' }[this.state] },
    stateColor2 () { return { RUNNING: '#2B63F0', DONE: '#FF8A1F', FAULT: '#FF2D1A', IDLE: '#26313F' }[this.state] },
    conn () {
      if (this.status === 'offline') return 'offline'
      if (!this.lastStatusAt) return 'unknown'
      if (!this.lastSeen) return 'stale'
      return Date.now() - this.lastSeen > 25000 ? 'stale' : 'online'
    },
    connLabel () { return { online: 'Live', offline: 'Offline', stale: 'Signal lost', unknown: 'Connecting' }[this.conn] },
    onlineShort () { return { online: 'LIVE', offline: 'OFF', stale: 'LOST', unknown: '···' }[this.conn] },
    stateWord () { return { RUNNING: 'Drying', DONE: 'Dry', FAULT: 'Fault', IDLE: 'Standing by' }[this.state] },
    heroSub () {
      return { RUNNING: 'Fans running, chamber sealed', DONE: 'Cycle finished — shoes ready', FAULT: 'Cycle halted by safety logic', IDLE: 'Rack empty, ready when you are' }[this.state]
    },
    reasonText () {
      if (this.state === 'RUNNING') return 'Cycle in progress'
      return this.REASONS[this.reason] || (this.state === 'IDLE' ? 'No cycle running' : 'No reason reported')
    },
    slabFoot () {
      if (this.state === 'RUNNING') return this.remainLabel + ' left'
      if (this.state === 'DONE') return 'last cycle ' + (this.lastCycleMin || '—') + ' min'
      if (this.state === 'FAULT') return 'cutoff at 45 °C'
      return this.selectedMin + ' min ready'
    },
    greeting () {
      const h = new Date(this.now).getHours()
      if (h < 5) return 'Still up'
      if (h < 12) return 'Good morning'
      if (h < 17) return 'Good afternoon'
      if (h < 22) return 'Good evening'
      return 'Late one'
    },
    clock () { return new Date(this.now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) },
    tempLabel () { return this.fmt2(this.shown.t) },
    rhLabel () { return this.fmt2(this.shown.h) },
    tempFrac () { return this.shown.t === null ? 0 : this.clamp((this.shown.t - 10) / 40, 0, 1) },
    rhFrac () { return this.shown.h === null ? 0 : this.clamp(this.shown.h / 100, 0, 1) },
    tempNote () {
      if (this.state === 'FAULT' && this.reason === 'over_temp') return 'Cutoff tripped — fan keeps running until it cools.'
      if (this.shown.t === null) return 'Waiting for the first reading.'
      if (this.shown.t >= 42) return 'Close to the safety cutoff.'
      return 'Normal drying band for a sealed chamber.'
    },
    rhNote () {
      if (this.shown.h === null) return 'Waiting for the first reading.'
      if (this.shown.h <= 45) return 'At or under target — auto-stop arms after 15 min.'
      if (this.shown.h >= 85) return 'Very wet load. Expect a long cycle.'
      return 'Falling toward the 45 % target.'
    },
    deviceNote () {
      if (this.conn === 'offline') return 'Device reported offline via last-will.'
      if (this.conn === 'stale') return 'No telemetry for over 25 s.'
      return 'Retained status is authoritative for control.'
    },
    fanLabel () { return this.tel.fan === 1 ? 'On' : 'Off' },
    lastFan () { return this.lastReason === 'over_temp' ? 'On (cool-down)' : 'Off' },
    rssi () { return Number.isFinite(this.tel.rssi) ? this.tel.rssi : -999 },
    rssiBars () { const r = this.rssi; if (r < -88) return 0; if (r < -78) return 1; if (r < -68) return 2; if (r < -58) return 3; return 4 },
    rssiLabel () { return this.rssi === -999 ? '—' : this.rssi + ' dBm' },
    rssiQuality () { const b = this.rssiBars; return ['no link', 'weak', 'fair', 'good', 'excellent'][b] },
    rssiSpark () {
      const pts = this.rssiHist.slice(-24)
      if (pts.length < 2) return ''
      return pts.map((p, i) => `${(i / (pts.length - 1)) * 160},${32 - this.clamp((p.rssi + 95) / 50, 0, 1) * 28}`).join(' ')
    },
    rssiDeltaLabel () {
      const pts = this.rssiHist.slice(-24)
      if (pts.length < 2) return 'collecting…'
      const d = Math.round(pts[pts.length - 1].rssi - pts[0].rssi)
      return (d > 0 ? '+' : d < 0 ? '−' : '±') + Math.abs(d) + ' dBm'
    },
    rssiAvgLabel () {
      const pts = this.rssiHist.slice(-24)
      if (!pts.length) return '—'
      return Math.round(pts.reduce((a, p) => a + p.rssi, 0) / pts.length) + ' dBm'
    },
    rssiBestLabel () {
      const pts = this.rssiHist.slice(-24)
      return pts.length ? Math.max(...pts.map(p => p.rssi)) + ' dBm' : '—'
    },
    rssiWorstLabel () {
      const pts = this.rssiHist.slice(-24)
      return pts.length ? Math.min(...pts.map(p => p.rssi)) + ' dBm' : '—'
    },
    cycleStats () {
      if (this.state === 'RUNNING' && this.session) {
        const pts = this.hist.filter(p => p.ts >= this.session)
        if (pts.length) return this.span(pts)
      }
      const s = this.sessions[0]
      if (s && Array.isArray(s.samples) && s.samples.length) return this.span(s.samples)
      return null
    },
    todaySessions () {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0)
      return this.sessions.filter(s => s.start >= d0.getTime()).length
    },
    todayFanMin () {
      const d0 = new Date(); d0.setHours(0, 0, 0, 0)
      return Math.round(this.sessions.filter(s => s.start >= d0.getTime())
        .reduce((a, s) => a + (Number(s.actualMin) || 0), 0))
    },
    rateLabel () {
      const n = this.hist.filter(p => Date.now() - p.ts < 60000).length
      return n === 0 ? '—' : n + ' / min'
    },
    uptimeLabel () {
      const s = this.tel.uptime_s
      if (!Number.isFinite(s)) return '—'
      const d = Math.floor(s / 86400); const h = Math.floor((s % 86400) / 3600); const m = Math.floor((s % 3600) / 60)
      return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`
    },
    duration () { return this.tel.duration_min },
    remain () { return Number.isFinite(this.tel.remain_s) ? Math.max(0, this.tel.remain_s) : null },
    remainLabel () {
      if (this.state === 'DONE') return '00:00'
      if (this.remain === null) return '--:--'
      const m = Math.floor(this.remain / 60); const s = this.remain % 60
      return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
    },
    elapsedPct () {
      if (this.state === 'DONE') return 1
      if (this.state !== 'RUNNING') return 0
      const total = (this.duration || this.selectedMin) * 60
      if (!total || this.remain === null) return 0
      return this.clamp(1 - this.remain / total, 0, 1)
    },
    startedLabel () { return this.session ? new Date(this.session).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    lastSeenLabel () {
      if (!this.lastSeen) return 'never'
      const s = Math.round((this.now - this.lastSeen) / 1000)
      if (s < 5) return 'just now'
      if (s < 60) return s + ' s ago'
      const m = Math.round(s / 60)
      if (m < 60) return m + ' min ago'
      return Math.round(m / 60) + ' h ago'
    },
    canStart () { return this.conn === 'online' && this.state !== 'FAULT' },
    canStop () { return this.state === 'RUNNING' },
    canCommand () { return this.canStart && !this.guest },
    lockReason () {
      if (this.guest) return 'Guest view is read-only. Open the owner link (no ?guest=1) to send commands.'
      if (this.conn === 'offline') return 'Device is offline (last seen ' + this.lastSeenLabel + '). Starts resume when the retained status says online.'
      if (this.conn === 'stale') return 'Telemetry is stale. Waiting for a fresh reading before arming a cycle.'
      if (this.state === 'FAULT') return 'Fault latched. Clear it on the device, then start again.'
      return 'Waiting for the device.'
    },
    lastReasonText () { return this.lastReason ? (this.REASONS[this.lastReason] || this.lastReason) : 'No finished cycle yet' },
    lastReasonKind () { return ['over_temp', 'sensor_fail'].includes(this.lastReason) ? 'bad' : ['dry', 'timer'].includes(this.lastReason) ? 'good' : '' },
    lastEndedLabel () { return this.lastEnded ? new Date(this.lastEnded).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
    accentStyle () { return { '--accent': this.accent, '--accent-2': this.accent } },
    windowMs () { return { '15m': 9e5, '1h': 36e5, '24h': 864e5 }[this.range] },
    points () {
      const start = Date.now() - this.windowMs
      const raw = this.hist.filter(p => p.ts >= start)
      if (raw.length < 2) return []
      const bucket = Math.max(1, Math.ceil(raw.length / 150))
      const out = []
      for (let i = 0; i < raw.length; i += bucket) {
        const slice = raw.slice(i, i + bucket)
        out.push({ ts: slice[Math.floor(slice.length / 2)].ts, t: slice.reduce((a, b) => a + b.t, 0) / slice.length, h: slice.reduce((a, b) => a + b.h, 0) / slice.length })
      }
      return out
    },
    chartEmpty () { return this.points.length < 2 },
    chartSummary () { return this.points.length ? `Temperature and humidity over the last ${this.range}, ending at ${this.tempLabel} degrees and ${this.rhLabel} percent` : 'No climate data yet' },
    scaled () {
      const start = Date.now() - this.windowMs
      return this.points.map(p => ({ x: this.clamp(((p.ts - start) / this.windowMs) * this.chartW, 0, this.chartW), yT: this.yFor(p.t, 't'), yH: this.yFor(p.h, 'h'), t: p.t, h: p.h, ts: p.ts }))
    },
    pathT () { return this.line(this.scaled.map(p => [p.x, p.yT])) },
    pathH () { return this.line(this.scaled.map(p => [p.x, p.yH])) },
    areaT () { const p = this.scaled; return p.length ? this.line(p.map(q => [q.x, q.yT])) + ` L ${p[p.length - 1].x} 280 L ${p[0].x} 280 Z` : '' },
    areaH () { const p = this.scaled; return p.length ? this.line(p.map(q => [q.x, q.yH])) + ` L ${p[p.length - 1].x} 280 L ${p[0].x} 280 Z` : '' },
    sparkTemp () { return this.spark('t', 10, 50) },
    sparkRh () { return this.spark('h', 0, 100) },

    /* ── twin ── */
    mistOpacity () { return this.shown.h === null ? .08 : this.clamp(this.shown.h / 100, .06, .7) * .75 },
    mistLabel () { return this.shown.h === null ? '—' : Math.round(this.shown.h) + '%' },

    /* ── psychrometrics ── */
    dew () { return this.shown.t === null || this.shown.h === null ? null : this.mag(this.shown.t, this.shown.h) },
    dewLabel () { return this.dew === null ? '—' : this.dew.toFixed(1) },
    ah () {
      if (this.shown.t === null || this.shown.h === null) return null
      return 216.7 * (this.shown.h / 100) * 6.112 * Math.exp((17.67 * this.shown.t) / (243.5 + this.shown.t)) / (273.15 + this.shown.t)
    },
    ahLabel () { return this.ah === null ? '—' : this.ah.toFixed(1) },
    vp () {
      if (this.shown.t === null || this.shown.h === null) return null
      return 6.112 * Math.exp((17.67 * this.shown.t) / (243.5 + this.shown.t)) * this.shown.h / 100
    },
    vpLabel () { return this.vp === null ? '—' : this.vp.toFixed(1) },
    dampness () {
      const h = this.shown.h
      if (h === null) return 'Unknown'
      if (h >= 85) return 'Soaked'
      if (h >= 66) return 'Damp'
      if (h > 45) return 'Almost dry'
      return 'Dry'
    },
    dampKind () { return this.shown.h === null ? '' : this.shown.h > 66 ? 'bad' : this.shown.h > 45 ? 'warm' : 'good' },

    /* ── ETA / rate ── */
    etaInfo () {
      const pts = this.hist.filter(p => Date.now() - p.ts <= 10 * 60 * 1000)
      if (pts.length < 6) return { min: null, conf: 'low', span: pts.length }
      const t0 = pts[0].ts
      const xs = pts.map(p => (p.ts - t0) / 60000)
      const ys = pts.map(p => p.h)
      const n = xs.length
      const mx = xs.reduce((a, b) => a + b, 0) / n
      const my = ys.reduce((a, b) => a + b, 0) / n
      let num = 0, den = 0
      for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) ** 2 }
      const slope = den ? num / den : 0
      const b = my - slope * mx
      let ssRes = 0, ssTot = 0
      for (let i = 0; i < n; i++) { const pr = slope * xs[i] + b; ssRes += (ys[i] - pr) ** 2; ssTot += (ys[i] - my) ** 2 }
      const r2 = ssTot ? 1 - ssRes / ssTot : 0
      const cur = ys[n - 1]
      const span = xs[n - 1] - xs[0]
      const min = slope < -0.05 ? Math.max(0, Math.round((cur - 45) / -slope)) : null
      return { min, conf: (span < 5 || r2 < 0.45) ? 'low' : 'ok', span }
    },
    etaLabel () {
      if (this.state !== 'RUNNING') return '—'
      const i = this.etaInfo
      if (i.min === null) return 'stalled'
      if (i.min > 600) return '>10 h'
      const h = Math.floor(i.min / 60); const m = i.min % 60
      return h ? h + 'h ' + m + 'm' : m + ' min'
    },
    etaConf () { return this.etaInfo.conf },
    etaNote () {
      if (this.state !== 'RUNNING') return 'ETA appears while a cycle runs.'
      const i = this.etaInfo
      if (i.span < 5) return 'Need five minutes of falling RH before the trend is trustworthy.'
      if (i.min === null) return 'RH is flat or rising — no crossing of the 45 % target yet.'
      return 'Linear fit over the last 10 min, extended to the 45 % target.'
    },
    trendSpan () { return this.etaInfo.span + ' pts' },
    trendBars () {
      const pts = this.hist.slice(-12)
      if (pts.length < 2) return []
      const max = Math.max(...pts.map(p => p.h)); const min = Math.min(...pts.map(p => p.h))
      const span = Math.max(1, max - min)
      return pts.map(p => 20 + ((p.h - min) / span) * 80)
    },
    rate10 () {
      const pts = this.hist.filter(p => Date.now() - p.ts <= 10 * 60 * 1000)
      if (pts.length < 6) return null
      return (pts[0].h - pts[pts.length - 1].h) / ((pts[pts.length - 1].ts - pts[0].ts) / 60000) * 10
    },
    rateLabel () { return this.rate10 === null ? '—' : (this.rate10 > 0 ? '−' : '+') + Math.abs(this.rate10).toFixed(1) + ' %/10m' },
    speedPct () { return this.rate10 === null ? 0 : this.clamp((this.rate10 / 8) * 100, 0, 100) },
    rateNote () {
      if (this.rate10 === null) return 'Collecting a 10 min window…'
      if (this.rate10 <= 0.2) return 'Humidity is not falling. Check the load or the seal.'
      if (this.rate10 < 3) return 'Slow but steady — normal for thick boots.'
      return 'Strong drying. Cycle should finish early.'
    },
    anomalies () {
      const out = []
      const running = this.state === 'RUNNING'
      const started = this.session || 0
      const mins = started ? (Date.now() - started) / 60000 : 0
      if (running && mins >= 20 && this.rate10 !== null && this.rate10 < 0.4) out.push({ kind: 'warn', text: 'RH has not fallen in 20+ min. The chamber may be too humid, or the shoes are very wet.' })
      const last = this.hist.slice(-24)
      if (last.length >= 6) {
        const rise = (last[last.length - 1].t - last[0].t) / ((last[last.length - 1].ts - last[0].ts) / 60000)
        if (rise > 2.5) out.push({ kind: 'bad', text: 'Temperature is climbing unusually fast. The safety cutoff is 45 °C.' })
      }
      if (running && this.rate10 !== null && this.rate10 > 12) out.push({ kind: 'info', text: 'Very fast dry-down — sensor may be near a vent.' })
      return out
    },

    /* ── history ── */
    totalSessions () { return this.sessions.length },
    fanHours () { return (this.sessions.reduce((a, s) => a + (s.actualMin || 0), 0) / 60).toFixed(1) },
    successRate () {
      if (!this.sessions.length) return 0
      return Math.round(this.sessions.filter(s => ['dry', 'timer'].includes(s.endReason)).length / this.sessions.length * 100)
    },
    busyDay () {
      if (!this.sessions.length) return '—'
      const map = {}
      for (const s of this.sessions) { const k = new Date(s.start).toDateString(); map[k] = (map[k] || 0) + 1 }
      const best = Object.entries(map).sort((a, b) => b[1] - a[1])[0]
      return new Date(best[0]).toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })
    },
    calendar () {
      const map = {}
      for (const s of this.sessions) { const k = new Date(s.start).toISOString().slice(0, 10); map[k] = (map[k] || 0) + 1 }
      const cells = []
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const days = 26 * 7
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today.getTime() - i * 864e5)
        const k = d.toISOString().slice(0, 10)
        const n = map[k] || 0
        cells.push({ date: k, count: n, level: n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n === 3 ? 3 : 4 })
      }
      return cells
    },
    replaySeries () {
      const colors = ['var(--accent)', '#FFB23E']
      return this.picked.map((id, i) => {
        const s = this.sessions.find(x => x.id === id)
        if (!s || !s.samples || s.samples.length < 2) return { d: '', color: colors[i], label: '—' }
        const H = 180
        const d = s.samples.map((p, j) => {
          const x = (j / (s.samples.length - 1)) * this.chartW
          const y = H - (this.clamp(p.h, 0, 100) / 100) * H
          return (j ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)
        }).join(' ')
        return { d, color: colors[i], label: this.fmtDate(s.start) + ' · ' + s.actualMin + 'm' }
      })
    },
    nextRun () {
      if (!this.schedule.length) return '—'
      let best = null
      const now = new Date()
      for (let day = 0; day < 8; day++) {
        for (const e of this.schedule.filter(x => x.on)) {
          const [hh, mm] = (e.time || '00:00').split(':').map(Number)
          const d = new Date(now); d.setDate(now.getDate() + day); d.setHours(hh, mm, 0, 0)
          if (d.getTime() <= now.getTime()) continue
          if (((d.getDay() + 6) % 7) !== (e.dow % 7)) continue
          if (!best || d < best) best = d
        }
      }
      if (!best) return '—'
      return best.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })
    },

    /* ── phase 3: habits, energy, palette ── */
    dayKeys () {
      const set = new Set()
      for (const s of this.sessions) {
        if (!Number.isFinite(s.start)) continue
        set.add(new Date(s.start).toISOString().slice(0, 10))
      }
      return set
    },
    streakCurrent () {
      const set = this.dayKeys
      if (!set.size) return 0
      const d = new Date(this.now)
      d.setHours(12, 0, 0, 0)
      // a streak survives until today ends, so anchor on yesterday if today is empty
      if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
      let n = 0
      while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1) }
      return n
    },
    streakBest () {
      const days = [...this.dayKeys].sort()
      let best = 0
      let run = 0
      let prev = null
      for (const k of days) {
        const t = new Date(k + 'T12:00:00').getTime()
        run = prev !== null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1
        if (run > best) best = run
        prev = t
      }
      return best
    },
    fanMinutesAll () { return this.sessions.reduce((a, s) => a + (Number(s.actualMin) || 0), 0) },
    kwh () { return (this.fanMinutesAll / 60) * (this.watts / 1000) },
    energyLabel () {
      if (!this.kwh) return '0 Wh'
      return this.kwh < 0.1 ? Math.round(this.kwh * 1000) + ' Wh' : this.kwh.toFixed(2) + ' kWh'
    },
    cost () { return this.kwh * this.tariff },
    costLabel () {
      if (!this.cost) return '0.00'
      return this.cost < 0.01 ? '<0.01' : this.cost.toFixed(2)
    },
    badges () {
      const S = this.sessions
      const dry = S.filter(s => s.endReason === 'dry').length
      const last10 = S.slice(0, 10)
      const clean10 = last10.length === 10 && last10.every(s => !['over_temp', 'sensor_fail'].includes(s.endReason))
      const early = S.some(s => new Date(s.start).getHours() < 7)
      const night = S.some(s => new Date(s.start).getHours() >= 22)
      const quick = S.some(s => s.plannedMin && s.endReason === 'dry' && s.actualMin <= s.plannedMin * 0.85)
      return [
        { id: 'first', label: 'First dry', note: 'Log one finished cycle', got: S.length >= 1 },
        { id: 'ten', label: 'Ten cycles', note: 'Ten finished cycles', got: S.length >= 10 },
        { id: 'fifty', label: 'Fifty cycles', note: 'Fifty finished cycles', got: S.length >= 50 },
        { id: 'dry10', label: 'Dry ten', note: '10 cycles reached the 45 % target', got: dry >= 10 },
        { id: 'clean10', label: 'Clean sheet', note: '10 fault-free cycles in a row', got: clean10 },
        { id: 'week', label: 'Week streak', note: 'Dry on 7 days in a row', got: this.streakBest >= 7 },
        { id: 'early', label: 'Early bird', note: 'A cycle started before 07:00', got: early },
        { id: 'night', label: 'Night owl', note: 'A cycle started at or after 22:00', got: night },
        { id: 'quick', label: 'Quick dry', note: 'Reached target 15 % under the planned time', got: quick }
      ]
    },
    earnedCount () { return this.badges.filter(b => b.got).length },
    notifyLabel () { return { granted: 'allowed', denied: 'blocked', default: 'not asked', unsupported: 'no API' }[this.notifyPerm] || this.notifyPerm },
    guestUrl () {
      if (typeof location === 'undefined') return ''
      const u = new URL(location.href)
      u.searchParams.set('guest', '1')
      return u.toString()
    },
    palActions () {
      const q = this.palQuery.trim().toLowerCase()
      const themeLabel = (this.themeList.find(t => t.id === this.theme) || {}).label || 'theme'
      const list = [
        { id: 'start60', label: 'Start drying · 60 min', hint: 'control', disabled: this.guest || !this.canStart },
        { id: 'start90', label: 'Start drying · 90 min', hint: 'control', disabled: this.guest || !this.canStart },
        { id: 'start120', label: 'Start drying · 120 min', hint: 'control', disabled: this.guest || !this.canStart },
        { id: 'stop', label: 'Stop the cycle', hint: 'control', disabled: this.guest || !this.canStop },
        { id: 'view:hero', label: 'Go to Chamber', hint: 'view' },
        { id: 'view:twin', label: 'Go to Digital twin', hint: 'view' },
        { id: 'view:history', label: 'Go to History', hint: 'view' },
        { id: 'view:health', label: 'Go to Device health', hint: 'view' },
        { id: 'theme', label: 'Cycle theme', hint: themeLabel.toLowerCase() },
        { id: 'chime', label: 'Toggle chime', hint: this.chimeOn ? 'on' : 'off' },
        { id: 'csv', label: 'Export sessions CSV', hint: this.sessions.length + ' rows', disabled: !this.sessions.length },
        { id: 'png', label: 'Save report PNG', hint: 'image' },
        { id: 'guest', label: 'Copy guest link', hint: 'read-only' },
        { id: 'notify', label: 'Enable browser alerts', hint: this.notifyLabel },
        { id: 'shortcuts', label: 'Keyboard shortcuts', hint: '?' },
        { id: 'sched', label: 'Add a schedule slot', hint: 'weekly cron', disabled: this.guest },
        { id: 'replay', label: 'Replay newest session', hint: this.sessions.length ? this.fmtDate(this.sessions[0].start) : 'no runs', disabled: !this.sessions.length }
      ]
      return list.filter(a => !q || (a.label + ' ' + a.hint).toLowerCase().includes(q))
    }
  },
  watch: {
    msg (m) { if (m?.ui) this.ingest(m.ui) },
    range () { this.hover = null },
    palQuery () { this.palIndex = 0 },
    view () {
      this.$nextTick(() => {
        if (this.$refs.chart && this.ro) this.ro.observe(this.$refs.chart)
      })
    }
  },
  methods: {
    clamp (v, lo, hi) { return Math.min(hi, Math.max(lo, v)) },
    span (pts) {
      const ts = pts.map(p => Number(p.t)).filter(Number.isFinite)
      const hs = pts.map(p => Number(p.h)).filter(Number.isFinite)
      if (!ts.length || !hs.length) return null
      return { minRh: Math.min(...hs), maxRh: Math.max(...hs), maxT: Math.max(...ts), minT: Math.min(...ts), n: pts.length }
    },
    fmt2 (v) { return Number.isFinite(v) ? v.toFixed(1) : '—' },
    mag (t, h) {
      const g = (17.27 * t) / (237.7 + t) + Math.log(this.clamp(h, 1, 100) / 100)
      return (237.7 * g) / (17.27 - g)
    },
    yFor (v, kind) {
      const frac = kind === 't' ? this.clamp((v - 10) / 40, 0, 1) : this.clamp(v / 100, 0, 1)
      return 268 - frac * 252
    },
    line (pairs) { return pairs.length ? pairs.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') : '' },
    spark (key, lo, hi) {
      const pts = this.hist.slice(-40).filter(p => Number.isFinite(p[key]))
      if (pts.length < 2) return ''
      return pts.map((p, i) => `${(i / (pts.length - 1)) * 160},${34 - this.clamp((p[key] - lo) / (hi - lo), 0, 1) * 30}`).join(' ')
    },
    ingest (u) {
      if (u.kind === 'ack') {
        this.addLog(u.ok ? 'ok' : 'warn', u.text)
        this.toast(u.ok ? 'good' : 'warn', u.text)
        return
      }
      if (u.kind === 'history') {
        if (Array.isArray(u.sessions)) this.sessions = u.sessions.slice().reverse()
        return
      }
      if (u.kind === 'schedule') {
        if (Array.isArray(u.schedule)) this.schedule = u.schedule
        if (u.queued) {
          this.queued = true
          this.addLog('warn', 'Scheduled run skipped — device offline')
        }
        return
      }
      if (u.kind === 'status') {
        const was = this.status
        this.status = u.value
        this.lastStatusAt = Date.now()
        if (u.value === 'online') this.loading = false
        if (u.value === 'offline') this.loading = false   // jangan biarkan skeleton shimmer selamanya
        if (was !== u.value) this.addLog(u.value === 'online' ? 'ok' : 'warn', u.value === 'online' ? 'Device online' : 'Device offline (LWT)')
        return
      }
      if (u.kind === 'state') {
        const prev = this.state
        this.devState = u.state
        this.reason = u.reason
        this.lastSeen = Date.now()
        if (Number.isFinite(u.duration_min)) this.tel.duration_min = u.duration_min
        if (Number.isFinite(u.remain_s)) this.tel.remain_s = u.remain_s
        if (u.state === 'RUNNING' && prev !== 'RUNNING') {
          this.session = Date.now()
          this.peakTemp = null
          this.addLog('ok', 'Cycle started · ' + (u.duration_min || this.selectedMin) + ' min')
        }
        if (u.state === 'IDLE') this.session = null   // stop manual: jangan tinggalkan "Started" lama
        if (u.state === 'DONE' || u.state === 'FAULT') this.closeCycle(u.state)
        if (u.state === 'FAULT') {
          this.faultCount++
          this.addLog('bad', 'Fault · ' + (this.REASONS[u.reason] || 'device halted'))
          this.notifyBrowser('Shoe dryer fault', this.REASONS[u.reason] || 'The cycle was halted.')
          this.toast('bad', 'Fault: ' + (this.REASONS[u.reason] || 'device halted'))
        }
        if (u.state === 'DONE') {
          this.addLog('ok', 'Cycle finished · ' + (this.REASONS[u.reason] || 'done'))
          this.notifyBrowser('Shoe dryer finished', this.REASONS[u.reason] || 'Shoes are ready.')
          this.toast('good', 'Cycle finished — ' + (this.REASONS[u.reason] || 'done'))
        }
        return
      }
      if (u.kind === 'telemetry') {
        const t = Number(u.t); const h = Number(u.h)
        if (!Number.isFinite(t) || !Number.isFinite(h)) return
        this.loading = false
        this.lastSeen = Date.now()
        this.status = 'online'
        this.lastStatusAt = this.lastStatusAt || Date.now()
        this.tel = { ...this.tel, ...u, t, h }
        this.tween('t', t); this.tween('h', h)
        const last = this.hist[this.hist.length - 1]
        if (!last || Date.now() - last.ts > 3500) {
          this.hist.push({ ts: Date.now(), t, h })
          const cut = Date.now() - 864e5
          while (this.hist.length && this.hist[0].ts < cut) this.hist.shift()
          if (this.hist.length > 17000) this.hist.splice(0, this.hist.length - 17000)
        }
        if (u.state === 'RUNNING' && (this.peakTemp === null || t > this.peakTemp)) this.peakTemp = t
        if (Number.isFinite(Number(u.rssi))) {
          this.rssiHist.push({ ts: Date.now(), rssi: Number(u.rssi) })
          if (this.rssiHist.length > 24) this.rssiHist.shift()
        }
        this.blink = true
        setTimeout(() => { this.blink = false }, 260)
      }
    },
    tween (key, target) {
      const from = this.shown[key]
      if (this.reduceMotion || !Number.isFinite(from)) { this.shown[key] = target; return }
      const t0 = performance.now()
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 650)
        this.shown[key] = from + (target - from) * (1 - Math.pow(1 - k, 3))
        if (k < 1) requestAnimationFrame(step); else this.shown[key] = target
      }
      requestAnimationFrame(step)
    },
    closeCycle () {
      this.lastCycleMin = this.duration && this.remain !== null ? Math.max(1, Math.round(this.duration - this.remain / 60)) : this.duration || null
      this.lastReason = this.reason
      this.lastEnded = Date.now()
      this.lastEndRh = this.tel.h
      this.lastPeakTemp = this.peakTemp
      this.session = null
    },
    beginHold () {
      if (!this.canStop || this.holding) return
      this.holding = true; this.holdPct = 0
      const t0 = performance.now()
      const step = (now) => {
        this.holdPct = this.clamp((now - t0) / 900, 0, 1) * 100
        if (this.holdPct >= 100) { this.fireStop(); return }
        if (this.holding) this.holdRaf = requestAnimationFrame(step)
      }
      this.holdRaf = requestAnimationFrame(step)
    },
    endHold () {
      if (!this.holding) return
      this.holding = false
      cancelAnimationFrame(this.holdRaf)
      this.holdPct = 0
    },
    fireStop () { this.holding = false; this.holdPct = 0; this.command('STOP') },
    start (min) {
      if (!this.canStart) return
      this.preset = this.presets.find(p => p.min === min)?.id || null
      this.command(min === 90 ? 'START' : 'START ' + min)
    },
    pickPreset (p) { this.preset = p.id; this.selectedMin = p.min },
    applyCustom () {
      const v = this.clamp(Math.round(Number(this.customMin) || 0), 5, 180)
      if (!v) return
      this.customMin = v; this.selectedMin = v; this.preset = null
    },
    command (text) {
      if (this.guest) { this.toast('warn', 'Guest view is read-only'); return }
      this.addLog('cmd', 'Command sent · ' + text)
      this.send({ cmd: text })
    },
    setTheme (id) { this.theme = id; localStorage.setItem('sd.theme', id) },
    setAccent (a) { this.accent = a; localStorage.setItem('sd.accent', a) },
    openSettings () { this.settingsOpen = true },
    jump (id) { document.getElementById(id)?.scrollIntoView({ behavior: this.reduceMotion ? 'auto' : 'smooth', block: 'start' }) },
    toast (kind, text) {
      const id = ++this.toastId
      this.toasts.push({ id, kind, text })
      setTimeout(() => this.dropToast(id), 4200)
      if (this.toasts.length > 3) this.toasts.shift()
      if (this.chimeOn) this.chime(kind)
    },
    dropToast (id) { this.toasts = this.toasts.filter(t => t.id !== id) },
    onHover (e) {
      if (!this.scaled.length) return
      const box = this.$refs.chart.getBoundingClientRect()
      const x = (e.clientX - box.left) * (this.chartW / box.width)
      let near = this.scaled[0]
      for (const p of this.scaled) if (Math.abs(p.x - x) < Math.abs(near.x - x)) near = p
      this.hover = { x: near.x, yT: near.yT, yH: near.yH, t: near.t, h: near.h, time: new Date(near.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }
    },

    /* ── history helpers ── */
    fmtDate (ts) {
      const d = new Date(ts)
      return d.toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
    },
    shortReason (r) { return this.SHORT[r] || r || '—' },
    reasonKind (r) { return ['over_temp', 'sensor_fail'].includes(r) ? 'bad' : ['dry', 'timer'].includes(r) ? 'good' : '' },
    togglePick (id) {
      const i = this.picked.indexOf(id)
      if (i >= 0) this.picked.splice(i, 1)
      else { if (this.picked.length >= 2) this.picked.shift(); this.picked.push(id) }
    },

    /* ── scheduler ── */
    addSchedule () {
      if (this.guest) { this.toast('warn', 'Guest view is read-only'); return }
      this.schedule.push({ id: 's' + Date.now(), dow: new Date().getDay() === 0 ? 6 : new Date().getDay() - 1, time: '22:00', min: 90, on: true })
      this.pushSchedule()
    },
    removeSchedule (id) {
      if (this.guest) { this.toast('warn', 'Guest view is read-only'); return }
      this.schedule = this.schedule.filter(s => s.id !== id)
      this.pushSchedule()
    },
    pushSchedule () {
      localStorage.setItem('sd.schedule', JSON.stringify(this.schedule))
      if (this.guest) return
      this.send({ cmd: 'SCHEDULE_SET', schedule: this.schedule })
      this.addLog('ok', 'Schedule saved · ' + this.schedule.length + ' slot' + (this.schedule.length === 1 ? '' : 's'))
    },

    /* ── mission log ── */
    fmtLogTime (ts) { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) },
    addLog (kind, text) {
      this.log.unshift({ id: Date.now() + '-' + (++this.logId), at: Date.now(), kind, text })
      if (this.log.length > 200) this.log.length = 200
      try { localStorage.setItem('sd.log', JSON.stringify(this.log)) } catch (e) {}
    },
    clearLog () {
      this.log = []
      try { localStorage.removeItem('sd.log') } catch (e) {}
      this.toast('good', 'Mission log cleared')
    },

    /* ── chime (WebAudio, no assets) ── */
    unlockAudio () {
      if (this.audioCtx) return
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      try { this.audioCtx = new AC() } catch (e) { this.audioCtx = null }
    },
    chime (kind) {
      if (!this.audioCtx) return
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume().catch(() => {})
      const seq = kind === 'bad' ? [[392, 0], [311, 0.16]] : kind === 'warn' ? [[523, 0], [466, 0.12]] : [[523, 0], [784, 0.1]]
      const t0 = this.audioCtx.currentTime
      for (const [freq, delay] of seq) {
        const o = this.audioCtx.createOscillator()
        const g = this.audioCtx.createGain()
        o.type = 'sine'
        o.frequency.value = freq
        g.gain.setValueAtTime(0.0001, t0 + delay)
        g.gain.exponentialRampToValueAtTime(0.055, t0 + delay + 0.015)
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + delay + 0.22)
        o.connect(g).connect(this.audioCtx.destination)
        o.start(t0 + delay)
        o.stop(t0 + delay + 0.24)
      }
    },

    /* ── browser notifications ── */
    notifyBrowser (title, body) {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
      if (!document.hidden) return
      try { new Notification(title, { body, tag: 'shoe-dryer' }) } catch (e) {}
    },
    requestNotify () {
      if (typeof Notification === 'undefined') { this.toast('warn', 'This browser has no notification API'); return }
      Notification.requestPermission().then(p => {
        this.notifyPerm = p
        this.toast(p === 'granted' ? 'good' : 'warn', p === 'granted' ? 'Browser alerts on' : 'Alerts ' + p)
      }).catch(() => {})
    },

    /* ── export ── */
    saveBlob (blob, name) {
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = name
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1500)
    },
    stamp () {
      const d = new Date()
      return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0')
    },
    exportCsv () {
      if (!this.sessions.length) { this.toast('warn', 'No sessions to export yet'); return }
      const head = ['id', 'start_iso', 'planned_min', 'actual_min', 'end_reason', 'start_rh', 'end_rh', 'peak_temp_c']
      const rows = this.sessions.map(s => [
        s.id, new Date(s.start).toISOString(), s.plannedMin, s.actualMin, s.endReason,
        Number(s.startRh).toFixed(1), Number(s.endRh).toFixed(1),
        Number.isFinite(s.peakTemp) ? Number(s.peakTemp).toFixed(1) : ''
      ])
      const csv = '\ufeff' + [head, ...rows]
        .map(r => r.map(v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(','))
        .join('\r\n')
      this.saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), 'shoe-dryer-sessions-' + this.stamp() + '.csv')
      this.addLog('ok', 'Exported ' + rows.length + ' sessions to CSV')
      this.toast('good', 'CSV exported · ' + rows.length + ' rows')
    },
    snapshot () {
      let c, x
      try {
        c = document.createElement('canvas')
        c.width = 1200
        c.height = 630
        x = c.getContext('2d')
      } catch (e) { x = null }
      if (!x) { this.toast('warn', 'Canvas unavailable in this browser'); return }
      const accent = this.accent
      const panel = (px, py, pw, ph, r) => {
        x.beginPath()
        if (typeof x.roundRect === 'function') x.roundRect(px, py, pw, ph, r)
        else x.rect(px, py, pw, ph)
      }
      x.fillStyle = '#04060D'
      x.fillRect(0, 0, 1200, 630)
      const glow = x.createRadialGradient(860, 40, 20, 860, 40, 640)
      glow.addColorStop(0, accent + '4D')
      glow.addColorStop(1, 'rgba(4,6,13,0)')
      x.fillStyle = glow
      x.fillRect(0, 0, 1200, 630)

      panel(48, 48, 1104, 534, 34)
      x.fillStyle = 'rgba(255,255,255,.035)'
      x.fill()
      x.strokeStyle = 'rgba(255,255,255,.14)'
      x.lineWidth = 2
      x.stroke()

      x.fillStyle = '#93A2B8'
      x.font = '600 18px "JetBrains Mono", monospace'
      x.fillText('SMART SHOE DRYER', 92, 122)
      x.fillStyle = accent
      x.fillRect(92, 140, 64, 4)

      x.fillStyle = '#EAF1FC'
      x.font = '700 74px "Plus Jakarta Sans", system-ui, sans-serif'
      x.fillText(this.stateWord, 92, 240)
      x.fillStyle = '#93A2B8'
      x.font = '400 21px "Plus Jakarta Sans", system-ui, sans-serif'
      x.fillText(this.reasonText, 92, 278)

      x.textAlign = 'right'
      x.fillStyle = '#EAF1FC'
      x.font = '600 56px "JetBrains Mono", monospace'
      x.fillText(this.tempLabel + '°', 1108, 214)
      x.fillText(this.rhLabel + '%', 1108, 282)
      x.fillStyle = '#5D6B82'
      x.font = '500 16px "JetBrains Mono", monospace'
      x.fillText('AIR °C', 1108, 238)
      x.fillText('RH %', 1108, 306)
      x.textAlign = 'left'

      x.strokeStyle = 'rgba(255,255,255,.1)'
      x.lineWidth = 1
      x.beginPath()
      x.moveTo(92, 334)
      x.lineTo(1108, 334)
      x.stroke()

      const stats = [
        ['CYCLES', String(this.totalSessions)],
        ['DRY STREAK', this.streakCurrent + ' d'],
        ['FAN HOURS', this.fanHours + ' h'],
        ['ENERGY · EST', this.energyLabel]
      ]
      stats.forEach(([k, v], i) => {
        const px = 92 + i * 258
        x.fillStyle = '#5D6B82'
        x.font = '600 14px "JetBrains Mono", monospace'
        x.fillText(k, px, 380)
        x.fillStyle = '#EAF1FC'
        x.font = '600 34px "JetBrains Mono", monospace'
        x.fillText(v, px, 420)
      })

      const pts = this.hist.slice(-90)
      const bx = 92
      const by = 452
      const bw = 1016
      const bh = 78
      x.strokeStyle = 'rgba(255,255,255,.08)'
      x.strokeRect(bx, by, bw, bh)
      if (pts.length > 1) {
        const line = (key) => pts.map((p, i) => [bx + (i / (pts.length - 1)) * bw, by + bh - (this.clamp(p[key], 0, 100) / 100) * bh])
        const draw = (pairs, color, width) => {
          x.beginPath()
          pairs.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)))
          x.strokeStyle = color
          x.lineWidth = width
          x.stroke()
        }
        draw(line('h'), accent, 2.4)
        draw(pts.map((p, i) => [bx + (i / (pts.length - 1)) * bw, by + bh - (this.clamp(p.t, 0, 50) / 50) * bh]), '#FFD166', 1.4)
      } else {
        x.fillStyle = '#5D6B82'
        x.font = '400 17px "Plus Jakarta Sans", system-ui, sans-serif'
        x.fillText('No climate samples in this browser yet.', bx + 20, by + 46)
      }
      x.fillStyle = '#5D6B82'
      x.font = '400 14px "JetBrains Mono", monospace'
      x.fillText('RH % (accent) · air °C (amber)', bx + 4, by + bh + 22)

      x.fillStyle = '#5D6B82'
      x.font = '400 16px "Plus Jakarta Sans", system-ui, sans-serif'
      x.fillText('Generated ' + new Date().toLocaleString() + ' · psychrometrics, ETA and energy are estimates', 92, 566)
      x.textAlign = 'right'
      x.fillText('SD · phase 3', 1108, 566)
      x.textAlign = 'left'

      c.toBlob(b => {
        if (!b) { this.toast('warn', 'PNG encode failed'); return }
        this.saveBlob(b, 'shoe-dryer-report-' + this.stamp() + '.png')
        this.addLog('ok', 'Report PNG saved')
        this.toast('good', 'Report PNG saved')
      }, 'image/png')
    },

    /* ── guest / prefs ── */
    savePrefs () {
      try {
        localStorage.setItem('sd.chime', this.chimeOn ? 'on' : 'off')
        localStorage.setItem('sd.watts', String(this.watts))
        localStorage.setItem('sd.tariff', String(this.tariff))
      } catch (e) {}
      this.addLog('ok', 'Preferences · ' + (this.chimeOn ? 'chime on' : 'chime off') + ' · ' + this.watts + ' W')
    },
    toggleGuest () {
      try {
        const u = new URL(location.href)
        if (this.guest) u.searchParams.delete('guest')
        else u.searchParams.set('guest', '1')
        location.href = u.toString()
      } catch (e) { this.guest = !this.guest }
    },
    copyGuestLink () {
      const url = this.guestUrl
      const done = () => {
        this.toast('good', 'Guest link copied')
        this.addLog('ok', 'Guest link copied')
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done).catch(() => this.toast('warn', url))
      else this.toast('warn', url)
    },

    /* ── palette + keys ── */
    openPalette () {
      this.paletteOpen = true
      this.palQuery = ''
      this.palIndex = 0
      this.$nextTick(() => { if (this.$refs.palInput) this.$refs.palInput.focus() })
    },
    closePalette () { this.paletteOpen = false },
    palMove (d) {
      const n = this.palActions.length
      if (!n) return
      this.palIndex = (this.palIndex + d + n) % n
    },
    cycleTheme () {
      const i = this.themeList.findIndex(t => t.id === this.theme)
      this.setTheme(this.themeList[(i + 1) % this.themeList.length].id)
    },
    runAction (id) {
      if (!id) return
      this.closePalette()
      if (id.startsWith('view:')) { this.view = id.slice(5); return }
      switch (id) {
        case 'start60': this.start(60); break
        case 'start90': this.start(90); break
        case 'start120': this.start(120); break
        case 'stop': this.command('STOP'); break
        case 'theme': this.cycleTheme(); break
        case 'chime': this.chimeOn = !this.chimeOn; this.savePrefs(); break
        case 'csv': this.exportCsv(); break
        case 'png': this.snapshot(); break
        case 'guest': this.copyGuestLink(); break
        case 'notify': this.requestNotify(); break
        case 'shortcuts': this.shortcutsOpen = true; break
        case 'sched': this.addSchedule(); break
        case 'replay': if (this.sessions.length) { this.view = 'history'; this.picked = [this.sessions[0].id] } break
      }
    },
    onKey (e) {
      const tag = (e.target && e.target.tagName) || ''
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (this.paletteOpen) this.closePalette(); else this.openPalette()
        return
      }
      if (e.key === 'Escape') {
        this.paletteOpen = false
        this.settingsOpen = false
        this.shortcutsOpen = false
        return
      }
      if (this.paletteOpen) {
        if (typing) return
        if (e.key === 'ArrowDown') { e.preventDefault(); this.palMove(1) }
        else if (e.key === 'ArrowUp') { e.preventDefault(); this.palMove(-1) }
        else if (e.key === 'Enter') { e.preventDefault(); this.runAction(this.palActions[this.palIndex] && this.palActions[this.palIndex].id) }
        return
      }
      if (!typing && e.key === '?') { e.preventDefault(); this.shortcutsOpen = !this.shortcutsOpen }
    },

    /* ── PWA (manifest + tiny service worker served by the flow) ── */
    setupPwa () {
      try {
        if (!document.querySelector('link[rel="manifest"]')) {
          const link = document.createElement('link')
          link.rel = 'manifest'
          link.href = '/sd/manifest.webmanifest'
          document.head.appendChild(link)
        }
        let meta = document.querySelector('meta[name="theme-color"]')
        if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta) }
        meta.content = '#04060D'
        if ('serviceWorker' in navigator && location.protocol !== 'file:') {
          navigator.serviceWorker.register('/sd/sw.js', { scope: '/' })
            .then(() => { this.pwaState = 'ready' })
            .catch(() => { this.pwaState = 'unavailable' })
        } else {
          this.pwaState = 'no SW'
        }
      } catch (e) { this.pwaState = 'error' }
    }
  },
  mounted () {
    const st = localStorage.getItem('sd.theme')
    if (['aurora', 'cyber', 'light', 'oled'].includes(st)) this.theme = st
    const sa = localStorage.getItem('sd.accent')
    if (sa) this.accent = sa
    try { const ss = JSON.parse(localStorage.getItem('sd.schedule') || '[]'); if (Array.isArray(ss)) this.schedule = ss } catch (e) {}
    try { const lg = JSON.parse(localStorage.getItem('sd.log') || '[]'); if (Array.isArray(lg)) { this.log = lg; this.logId = lg.length } } catch (e) {}
    this.chimeOn = localStorage.getItem('sd.chime') !== 'off'
    this.watts = this.clamp(Number(localStorage.getItem('sd.watts')) || 45, 1, 2000)
    this.tariff = Math.max(0, Number(localStorage.getItem('sd.tariff')) || 0.15)
    try {
      const q = new URLSearchParams(location.search)
      this.guest = q.get('guest') === '1'
      const v = q.get('view')
      if (['hero', 'twin', 'history', 'health'].includes(v)) this.view = v
    } catch (e) {}
    this.notifyPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
    this.reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    this.ro = new ResizeObserver(([e]) => { this.chartW = Math.max(320, Math.round(e.contentRect.width)) })
    if (this.$refs.chart) this.ro.observe(this.$refs.chart)
    this.tickTimer = setInterval(() => { this.now = Date.now() }, 1000)
    // device diam saja (tidak publish status/telemetri): matikan skeleton setelah 6 s
    this.loadTimer = setTimeout(() => { this.loading = false }, 6000)
    this.$socket.on('msg-input:' + this.id, (m) => { if (m?.ui) this.ingest(m.ui) })
    window.addEventListener('keydown', this.onKey)
    window.addEventListener('pointerdown', this.unlockAudio, { once: true })
    this.setupPwa()
    this.addLog('ok', 'Console opened · ' + (this.guest ? 'guest view' : 'owner view'))
    if (this.msg?.ui) this.ingest(this.msg.ui)
    this.send({ cmd: 'HISTORY_GET' })
    if (this.schedule.length && !this.guest) this.send({ cmd: 'SCHEDULE_SET', schedule: this.schedule })
  },
  unmounted () {
    clearInterval(this.tickTimer)
    clearTimeout(this.loadTimer)
    cancelAnimationFrame(this.holdRaf)
    this.ro?.disconnect()
    this.$socket.off('msg-input:' + this.id)
    window.removeEventListener('keydown', this.onKey)
    window.removeEventListener('pointerdown', this.unlockAudio)
  }
}
</script>