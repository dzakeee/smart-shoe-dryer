<template>
<div class="sd" :data-theme="theme" :class="[stateClass, {'no-motion': reduceMotion, 'is-sheet': settingsOpen}]" :style="accentStyle" @keydown.esc="settingsOpen = false">

  <!-- ── state-reactive aurora ─────────────────────────────────────── -->
  <div class="aura" aria-hidden="true">
    <span class="blob b1"></span><span class="blob b2"></span>
    <span class="blob b3"></span><span class="blob b4"></span>
  </div>
  <div class="grain" aria-hidden="true"></div>

  <!-- ── left rail (desktop) ───────────────────────────────────────── -->
  <nav class="rail" aria-label="Sections">
    <span class="brand" @click="view='hero'" aria-label="Chamber">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 15.5h13.2c1.2 0 2-.8 2-2V11a2 2 0 0 0-2-2H8.4L5 6.6A2 2 0 0 0 3.8 6H3v9.5Z"/><path d="M3 18.5h18"/></svg>
    </span>
    <button class="rail-btn" :class="{ 'is-on': view==='hero' }" @click="view='hero'" aria-label="Chamber">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 11 12 4l8 7v9H4v-9Z"/><path d="M9 20v-6h6v6"/></svg><span>Chamber</span>
    </button>
    <button class="rail-btn" :class="{ 'is-on': view==='twin' }" @click="view='twin'" aria-label="Digital twin">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="4"/></svg><span>Twin</span>
    </button>
    <button class="rail-btn" :class="{ 'is-on': view==='history' }" @click="view='history'" aria-label="Session history">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5h16v14H4z"/><path d="M4 10h16M9 5v14"/></svg><span>History</span>
    </button>
    <button class="rail-btn" :class="{ 'is-on': view==='health' }" @click="view='health'" aria-label="Device health">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 21V19a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2M16 3H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/><path d="M15 15h.01M12 15h.01M9 15h.01"/></svg><span>Health</span>
    </button>
    <button class="rail-btn" :class="{ 'is-on': view==='settings' }" @click="openSettings" aria-label="Appearance">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg><span>Theme</span>
    </button>
    <div class="rail-foot mono">{{ onlineShort }}</div>
  </nav>

  <main class="wrap">
    <div class="top">
      <p class="eyebrow"><span class="tickmark"></span> Smart Shoe Dryer</p>
      <div class="top-actions">
        <span v-if="guest" class="chip guest mono">guest · read-only</span>
        <span class="chip ghost mono">{{ clock }}</span>
        <button class="icon-btn" @click="openPalette" aria-label="Command palette" aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m7 8 4-4 4 4M7 16l4 4 4-4M4 12h16"/></svg>
        </button>
        <button class="icon-btn" @click="snapshot" aria-label="Save report PNG">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>
        </button>
        <button class="icon-btn" @click="shortcutsOpen = true" aria-label="Keyboard shortcuts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/></svg>
        </button>
        <button class="icon-btn" @click="openSettings" aria-label="Appearance and accent" aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>
        </button>
      </div>
    </div>

    <div class="grid">

      <!-- ── HERO / CHAMBER (phase 1 core) ─────────────────────────── -->
      <section v-if="view==='hero'" id="hero">

        <article class="card hero">
          <div class="hero-head">
            <div>
              <p class="greet">{{ greeting }}</p>
              <p class="hero-sub">{{ heroSub }}</p>
            </div>
            <span class="badge" :class="conn" role="status" aria-live="polite">
              <i class="dot" aria-hidden="true"></i>{{ connLabel }}
            </span>
          </div>
          <div class="slab" :class="stateClass" aria-live="polite">
            <span class="slab-hatch" aria-hidden="true"></span>
            <p class="slab-word">{{ stateWord }}</p>
            <p class="slab-reason">{{ reasonText }}</p>
            <div class="slab-foot mono">{{ slabFoot }}</div>
            <div class="slab-rail mono" aria-hidden="true">
              <span v-for="n in 22" :key="n" :class="{ lit: n / 22 <= elapsedPct }"></span>
            </div>
          </div>
          <div class="hero-meta">
            <div><span class="k">Last seen</span><b class="mono">{{ lastSeenLabel }}</b></div>
            <div><span class="k">Chamber</span><b class="mono">{{ tempLabel }}°C · {{ rhLabel }}%RH</b></div>
            <div><span class="k">Fan</span><b class="mono">{{ fanLabel }}</b></div>
          </div>
        </article>

        <article class="card device">
          <header class="card-head"><h2>Device</h2><span class="pill mono">esp32-01</span></header>
          <div class="rssi-row">
            <div class="bars" :class="'q' + rssiBars" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <div><b class="mono">{{ rssiLabel }}</b><span class="k">link quality</span></div>
          </div>
          <dl class="facts">
            <div><dt>Uptime</dt><dd class="mono">{{ uptimeLabel }}</dd></div>
            <div><dt>Telemetry</dt><dd class="mono">{{ rateLabel }}</dd></div>
            <div><dt>Broker</dt><dd class="mono">mosquitto · 1883</dd></div>
            <div><dt>Firmware</dt><dd class="mono">sd-1.4 · DHT22</dd></div>
            <div><dt>Today · runs</dt><dd class="mono">{{ todaySessions }}</dd></div>
            <div><dt>Today · fan</dt><dd class="mono">{{ todayFanMin }} min</dd></div>
          </dl>
          <div class="dev-trend">
            <div class="spark-head"><span class="k">RSSI · last {{ rssiHist.length }} packets</span><span class="mono">{{ rssiAvgLabel }}</span></div>
            <svg class="spark rssi-spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><polyline :points="rssiSpark"/></svg>
          </div>
          <p class="note">{{ deviceNote }}</p>
        </article>

        <article class="card deck">
          <header class="card-head"><h2>Control deck</h2><span class="pill" :class="{'pill-warn': !canCommand}">{{ guest ? 'guest' : canStart ? 'ready' : 'locked' }}</span></header>
          <div class="deck-buttons">
            <button class="btn-start" :disabled="!canCommand" @click="start(selectedMin)" :aria-describedby="canCommand ? null : 'why-locked'">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>
              <span>Start drying</span><em class="mono">{{ selectedMin }} min</em>
            </button>
            <button class="btn-stop" :class="{ holding: holding, armed: canStop }" :disabled="!canStop || guest"
              @pointerdown.prevent="beginHold" @pointerup="endHold" @pointerleave="endHold" @pointercancel="endHold"
              @keydown.space.prevent="beginHold" @keyup.space="endHold" @keydown.enter.prevent="beginHold" @keyup.enter="endHold">
              <span class="hold-fill" :style="{ width: holdPct + '%' }" aria-hidden="true"></span>
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.6"/></svg>
              <span>{{ holding ? 'Release to stop' : 'Stop' }}</span><em>hold</em>
            </button>
          </div>
          <p v-if="!canStart" class="why" id="why-locked">{{ lockReason }}</p>
          <p v-if="guest" class="why">Guest view — device commands and schedule edits are disabled. Remove <span class="mono">?guest=1</span> from the URL for owner access.</p>
          <div class="chips" role="group" aria-label="Cycle length">
            <button v-for="m in [60, 90, 120]" :key="m" class="chip" :class="{ on: selectedMin === m }" :aria-pressed="selectedMin === m" @click="selectedMin = m">{{ m }} min</button>
            <label class="chip custom"><span class="sr">Custom minutes</span><input type="number" min="5" max="180" inputmode="numeric" v-model.number="customMin" @change="applyCustom" placeholder="—"><span>custom</span></label>
          </div>
          <div class="presets" role="group" aria-label="Shoe presets">
            <button v-for="p in presets" :key="p.id" class="preset" :class="{ on: preset === p.id }" :aria-pressed="preset === p.id" @click="pickPreset(p)">
              <svg viewBox="0 0 40 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path :d="p.d"/></svg><b>{{ p.name }}</b><span class="mono">{{ p.min }} min</span>
            </button>
          </div>
        </article>

        <article class="card count">
          <header class="card-head"><h2>Cycle</h2><span class="pill mono">{{ state }}</span></header>
          <div class="ring-wrap">
            <svg class="ring" viewBox="0 0 220 220" role="img" :aria-label="'Cycle progress ' + Math.round(elapsedPct * 100) + ' percent'">
              <defs><linearGradient id="countGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" :stop-color="stateColor1"/><stop offset="100%" :stop-color="stateColor2"/></linearGradient></defs>
              <circle class="ring-track" cx="110" cy="110" r="88"/>
              <circle class="ring-fill" cx="110" cy="110" r="88" stroke="url(#countGrad)" :stroke-dasharray="552" :stroke-dashoffset="552 - 552 * elapsedPct"/>
              <g class="ring-ticks" aria-hidden="true">
                <line v-for="n in 60" :key="n" :transform="'rotate(' + (n * 6) + ' 110 110)'" x1="110" y1="14" :x2="n % 5 === 0 ? 20 : 18" y2="20"/>
              </g>
            </svg>
            <div class="ring-mid"><b class="mono">{{ remainLabel }}</b><span class="mono">of {{ (duration || selectedMin) }}:00</span><em class="mono">{{ Math.round(elapsedPct * 100) }}% elapsed</em></div>
          </div>
          <div class="count-foot"><div><span class="k">Started</span><b class="mono">{{ startedLabel }}</b></div><div><span class="k">Planned</span><b class="mono">{{ duration || selectedMin }} min</b></div></div>
          <div class="count-stats">
            <div><span class="k">RH min</span><b class="mono">{{ cycleStats ? cycleStats.minRh.toFixed(0) + ' %' : '—' }}</b></div>
            <div><span class="k">RH max</span><b class="mono">{{ cycleStats ? cycleStats.maxRh.toFixed(0) + ' %' : '—' }}</b></div>
            <div><span class="k">Peak temp</span><b class="mono">{{ cycleStats ? cycleStats.maxT.toFixed(1) + ' °C' : '—' }}</b></div>
          </div>
        </article>

        <article class="card gauge gtemp">
          <header class="card-head"><h2>Air temperature</h2><span class="zone">cutoff 45 °C</span></header>
          <div class="gwrap"><svg viewBox="0 0 200 200" class="gauge-svg" role="img" :aria-label="'Temperature ' + tempLabel + ' degrees celsius'"><defs><linearGradient id="tempGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#3AC8FF"/><stop offset="55%" stop-color="#9BE8FF"/><stop offset="100%" stop-color="#FFD166"/></linearGradient></defs><circle class="gt" cx="100" cy="100" r="76"/><path class="gzone" d="M 100 24 A 76 76 0 0 1 158.5 151.6"/><circle class="gf" cx="100" cy="100" r="76" stroke="url(#tempGrad)" :stroke-dasharray="358" :stroke-dashoffset="358 - 358 * tempFrac"/><line class="gmark" x1="100" y1="10" x2="100" y2="20" transform="rotate(144 100 100)"/></svg><div class="gmid"><b class="mono">{{ tempLabel }}</b><span class="unit">°C</span></div></div><svg class="spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><polyline :points="sparkTemp"/></svg><p class="gauge-note">{{ tempNote }}</p>
        </article>

        <article class="card gauge grh">
          <header class="card-head"><h2>Chamber humidity</h2><span class="zone">target 45 %</span></header>
          <div class="gwrap"><svg viewBox="0 0 200 200" class="gauge-svg" role="img" :aria-label="'Relative humidity ' + rhLabel + ' percent'"><defs><linearGradient id="rhGrad" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#7A5CFF"/><stop offset="60%" stop-color="#3AC8FF"/><stop offset="100%" stop-color="#43E0A7"/></linearGradient></defs><circle class="gt" cx="100" cy="100" r="76"/><circle class="gf" cx="100" cy="100" r="76" stroke="url(#rhGrad)" :stroke-dasharray="358" :stroke-dashoffset="358 - 358 * rhFrac"/><line class="gmark target" x1="100" y1="10" x2="100" y2="22" transform="rotate(264 100 100)"/></svg><div class="gmid"><b class="mono">{{ rhLabel }}</b><span class="unit">%</span></div></div><svg class="spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><polyline :points="sparkRh"/></svg><p class="gauge-note">{{ rhNote }}</p>
        </article>

        <article class="card brief">
          <header class="card-head"><h2>Last cycle</h2><span class="pill mono">log</span></header>
          <div class="brief-row"><b class="mono">{{ lastCycleMin }} min</b><span class="reason-chip" :class="lastReasonKind">{{ lastReasonText }}</span></div>
          <dl class="facts">
            <div><dt>Ended</dt><dd class="mono">{{ lastEndedLabel }}</dd></div>
            <div><dt>RH at end</dt><dd class="mono">{{ lastEndRh === null ? '—' : lastEndRh.toFixed(0) + ' %' }}</dd></div>
            <div><dt>Peak temp</dt><dd class="mono">{{ lastPeakTemp === null ? '—' : lastPeakTemp.toFixed(1) + ' °C' }}</dd></div>
            <div><dt>Fan</dt><dd class="mono">{{ lastFan }}</dd></div>
          </dl>
          <p class="note">Full history + replay arrives on the History tab.</p>
        </article>

        <article class="card chart-card">
          <header class="card-head chart-head"><div><h2>Chamber climate</h2><p class="note inline">Live sensor trace · updates every 5 s</p></div><div class="seg" role="group" aria-label="Chart window"><button v-for="r in ranges" :key="r.id" class="seg-btn" :class="{ on: range === r.id }" :aria-pressed="range === r.id" @click="range = r.id">{{ r.label }}</button></div></header>
          <div class="legend"><span class="lg"><i class="sw t"></i>Temperature °C</span><span class="lg"><i class="sw h"></i>Humidity %RH</span><span class="lg dim"><i class="sw ref"></i>RH target 45 %</span><span class="lg dim"><i class="sw cut"></i>cutoff 45 °C</span></div>
          <div class="chart" ref="chart" @pointermove="onHover" @pointerleave="hover = null">
            <div v-if="chartEmpty" class="chart-empty"><div v-if="loading" class="sk sk-chart"></div><p v-else>No telemetry in this window.<br><span>Runs and idle periods draw here as data arrives.</span></p></div>
            <svg v-else :viewBox="'0 0 ' + chartW + ' 280'" preserveAspectRatio="none" class="chart-svg" role="img" :aria-label="chartSummary">
              <defs><linearGradient id="areaT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFD166" stop-opacity=".34"/><stop offset="100%" stop-color="#FFD166" stop-opacity="0"/></linearGradient><linearGradient id="areaH" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".42"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
              <g class="gridlines"><line v-for="n in 5" :key="'g'+n" x1="0" :y1="n*56" :x2="chartW" :y2="n*56"/></g>
              <line class="refline" x1="0" :y1="yFor(45,'h')" :x2="chartW" :y2="yFor(45,'h')"/><line class="cutline" x1="0" :y1="yFor(45,'t')" :x2="chartW" :y2="yFor(45,'t')"/>
              <path :d="areaH" fill="url(#areaH)"/><path :d="areaT" fill="url(#areaT)"/>
              <path class="line h" :d="pathH" filter="url(#glow)"/><path class="line t" :d="pathT"/>
              <g v-if="hover"><line class="cross" :x1="hover.x" y1="0" :x2="hover.x" y2="280"/><circle class="hf" :cx="hover.x" :cy="hover.yH" r="4"/><circle class="hf t" :cx="hover.x" :cy="hover.yT" r="4"/></g>
            </svg>
            <div v-if="hover" class="tip" :style="{ left: Math.min(hover.x, chartW - 130) + 'px' }"><b class="mono">{{ hover.time }}</b><span class="mono">{{ hover.t.toFixed(1) }} °C</span><span class="mono">{{ hover.h.toFixed(1) }} %RH</span></div>
          </div>
        </article>

        <article class="card insights">
          <header class="card-head">
            <div><h2>At a glance</h2><p class="note inline">Streaks, energy and the next scheduled run</p></div>
            <button class="chip ghost" @click="view='history'">History →</button>
          </header>
          <div class="insight-grid">
            <div class="insight">
              <span class="k">Dry streak</span>
              <b class="mono">{{ streakCurrent }}<em> d</em></b>
              <span class="insight-sub">{{ streakCurrent ? 'best ' + streakBest + ' d' : 'start a cycle' }}</span>
            </div>
            <div class="insight">
              <span class="k">Badges</span>
              <b class="mono">{{ earnedCount }}<em>/{{ badges.length }}</em></b>
              <span class="insight-sub">{{ badges.length - earnedCount }} to unlock</span>
            </div>
            <div class="insight">
              <span class="k">Energy · estimate</span>
              <b class="mono">{{ energyLabel }}</b>
              <span class="insight-sub">≈{{ costLabel }} at {{ watts }} W</span>
            </div>
            <div class="insight">
              <span class="k">Next run</span>
              <b class="insight-date">{{ nextRun }}</b>
              <span class="insight-sub">{{ queued ? 'offline — will warn' : schedule.length ? 'schedule armed' : 'no slots yet' }}</span>
            </div>
          </div>
        </article>

      </section>

<!-- ── DIGITAL TWIN + ANALYTICS ──────────────────────────────── -->
      <section v-else-if="view==='twin'" id="twin">
        <article class="card twin-card">
          <header class="card-head">
            <div><h2>Digital twin</h2><p class="note inline">Live cross-section · estimate of internal airflow</p></div>
            <span class="pill mono">{{ state }}</span>
          </header>
          <div class="twin" :class="{ fault: state==='FAULT', running: tel.fan===1 }">
            <svg viewBox="0 0 440 292" class="chamber" role="img" aria-label="Animated cross-section of the drying chamber">
              <defs>
                <linearGradient id="shell" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="rgba(255,255,255,.08)"/><stop offset="100%" stop-color="rgba(255,255,255,.015)"/>
                </linearGradient>
                <linearGradient id="mercury" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stop-color="#FF5A3C"/><stop offset="60%" stop-color="#FFB23E"/><stop offset="100%" stop-color="#FFD166"/>
                </linearGradient>
                <radialGradient id="mist"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".55"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></radialGradient>
                <!-- mercury tidak bisa keluar dari tabung + bulb -->
                <clipPath id="thermoClip">
                  <rect x="396" y="42" width="8" height="152" rx="4"/>
                  <circle cx="400" cy="202" r="8.6"/>
                </clipPath>
              </defs>

              <rect class="shell" x="14" y="14" width="412" height="264" rx="20" fill="url(#shell)"/>
              <!-- inner chamber x 30..360, centreline x = 195 -->
              <rect class="inner" x="30" y="30" width="330" height="232" rx="14"/>

              <!-- fans (symmetric about x = 195) -->
              <g class="fan-wrap">
                <g :class="['fan', { spin: tel.fan===1 }]" style="transform-origin:133px 82px">
                  <circle cx="133" cy="82" r="28" class="fan-hub"/>
                  <g class="blades">
                    <ellipse cx="133" cy="64" rx="7" ry="14"/><ellipse cx="133" cy="100" rx="7" ry="14"/>
                    <ellipse cx="115" cy="82" rx="14" ry="7"/><ellipse cx="151" cy="82" rx="14" ry="7"/>
                  </g>
                </g>
                <g :class="['fan', { spin: tel.fan===1 }]" style="transform-origin:257px 82px">
                  <circle cx="257" cy="82" r="28" class="fan-hub"/>
                  <g class="blades">
                    <ellipse cx="257" cy="64" rx="7" ry="14"/><ellipse cx="257" cy="100" rx="7" ry="14"/>
                    <ellipse cx="239" cy="82" rx="14" ry="7"/><ellipse cx="275" cy="82" rx="14" ry="7"/>
                  </g>
                </g>
              </g>

              <!-- airflow particles -->
              <g class="flow" aria-hidden="true">
                <circle v-for="n in 18" :key="'p'+n" class="particle" :class="{ active: tel.fan===1 }"
                  :cx="195 + ((n % 9) - 4) * 26" :cy="112" r="1.8" :style="{ animationDelay: ((n % 9) * 0.14 + Math.floor(n/9)*0.22) + 's' }"/>
              </g>

              <!-- mist layer -->
              <rect class="mist" x="30" y="150" width="330" height="112" rx="14" :style="{ opacity: mistOpacity }"/>

              <!-- shoes: pair centred on x = 195, lifted so the caption pill fits inside the inner frame -->
              <g class="shoes" transform="translate(8.5 -16)">
                <path class="shoe" d="M92 232c0-12 7-20 15-22 6-1 9 3 15 5l16 6c9 3 13 6 13 11 0 4-3 6-8 6H92Z"/>
                <path class="shoe" d="M222 232c0-12 7-20 15-22 6-1 9 3 15 5l16 6c9 3 13 6 13 11 0 4-3 6-8 6h-51Z"/>
                <path class="sole" d="M92 238h59M222 238h59"/>
              </g>

              <!-- thermometer: tube axis x = 400, bulb on the same axis, liquid clipped to tube + bulb -->
              <g class="thermo">
                <rect class="tube" x="394" y="40" width="12" height="154" rx="6"/>
                <line class="tick major" x1="382" y1="194" x2="392" y2="194"/>
                <line class="tick" x1="386" y1="175.5" x2="392" y2="175.5"/>
                <line class="tick major" x1="382" y1="157" x2="392" y2="157"/>
                <line class="tick" x1="386" y1="138.5" x2="392" y2="138.5"/>
                <line class="tick major" x1="382" y1="120" x2="392" y2="120"/>
                <line class="tick" x1="386" y1="101.5" x2="392" y2="101.5"/>
                <line class="tick major" x1="382" y1="83" x2="392" y2="83"/>
                <line class="tick" x1="386" y1="64.5" x2="392" y2="64.5"/>
                <line class="tick major" x1="382" y1="46" x2="392" y2="46"/>
                <g clip-path="url(#thermoClip)">
                  <rect class="mercury" x="396" :y="194 - 148 * tempFrac" width="8" :height="148 * tempFrac"/>
                  <circle class="mercury-bulb" cx="400" cy="202" r="8.6"/>
                </g>
                <circle class="bulb-ring" cx="400" cy="202" r="10.6"/>
              </g>

              <!-- DHT22 on the centreline -->
              <g class="dht" :class="{ blink: blink }">
                <rect x="172" y="42" width="46" height="26" rx="4"/>
                <text x="195" y="58" text-anchor="middle">DHT22</text>
              </g>

              <!-- caption pill: inside the inner chamber frame, centred, below the shoes -->
              <g class="twin-cap">
                <rect x="118" y="236" width="154" height="18" rx="9"/>
                <text x="195" y="245" text-anchor="middle" dominant-baseline="middle">{{ tel.fan===1 ? 'FANS ON' : 'FANS OFF' }} · {{ mistLabel }} MIST</text>
              </g>
            </svg>
          </div>
          <div class="twin-strip">
            <div><span class="k">Fans</span><b class="mono">{{ tel.fan===1 ? 'Running' : 'Idle' }}</b></div>
            <div><span class="k">Airflow</span><b class="mono">{{ tel.fan===1 ? 'down-draft' : 'still' }}</b></div>
            <div><span class="k">Mist</span><b class="mono">{{ rhLabel }} %RH</b></div>
            <div><span class="k">Heat</span><b class="mono">{{ tempLabel }} °C</b></div>
          </div>
        </article>

        <article class="card est psych">
          <header class="card-head"><h2>Psychrometrics</h2><span class="est-chip">estimate</span></header>
          <dl class="facts wide">
            <div><dt>Dew point</dt><dd class="mono">{{ dewLabel }} °C</dd></div>
            <div><dt>Absolute humidity</dt><dd class="mono">{{ ahLabel }} g/m³</dd></div>
            <div><dt>Shoe dampness</dt><dd><span class="reason-chip" :class="dampKind">{{ dampness }}</span></dd></div>
            <div><dt>Vapour pressure</dt><dd class="mono">{{ vpLabel }} hPa</dd></div>
          </dl>
          <p class="note">Magnus formula from the live t/h pair. Nothing is measured directly here.</p>
        </article>

        <article class="card est eta-card">
          <header class="card-head"><h2>Drying ETA</h2><span class="est-chip">estimate</span></header>
          <div class="eta">
            <b class="mono">{{ etaLabel }}</b>
            <span v-if="state === 'RUNNING'" class="conf" :class="etaConf">{{ etaConf === 'low' ? 'low confidence' : 'trend holds' }}</span>
            <span v-else class="conf">idle</span>
          </div>
          <p class="note">{{ etaNote }}</p>
          <div v-if="trendBars.length" class="minibars">
            <span v-for="(p,i) in trendBars" :key="i" :style="{ height: p + '%' }"></span>
          </div>
          <p v-else class="note mini-empty">Trend bars appear once two telemetry packets have landed.</p>
          <p class="note mono">{{ state === 'RUNNING' ? trendSpan + ' of RH samples used' : (trendBars.length ? trendBars.length + ' recent RH samples' : 'No cycle running') }}</p>
        </article>

        <article class="card est speed">
          <header class="card-head"><h2>Drying speed</h2><span class="est-chip">estimate</span></header>
          <div class="speed">
            <div class="speed-num mono">{{ rateLabel }}</div>
            <div class="speed-gauge"><span :style="{ width: speedPct + '%' }"></span></div>
            <div class="speed-scale mono"><span>stalled</span><span>fast</span></div>
          </div>
          <p class="note">{{ rateNote }}</p>
        </article>

        <article class="card est hints">
          <header class="card-head"><h2>Anomaly hints</h2><span class="est-chip">estimate</span></header>
          <ul v-if="anomalies.length">
            <li v-for="(a,i) in anomalies" :key="i" :class="a.kind"><i aria-hidden="true"></i><span>{{ a.text }}</span></li>
          </ul>
          <p v-else class="note">{{ state==='RUNNING' ? 'No anomalies in the current window.' : 'Hints appear while a cycle is running.' }}</p>
          <p class="note">Rules: RH flatline after 20 min · fast heat rise · short sample window.</p>
        </article>

      </section>

      <!-- ── HISTORY + CALENDAR + SCHEDULER ────────────────────────── -->
      <section v-else-if="view==='history'" id="history">
        <article class="card sess-card">
          <header class="card-head">
            <div><h2>Session history</h2><p class="note inline">Click a row to replay · tick two to overlay</p></div>
            <span class="pill mono">{{ sessions.length }} runs</span>
          </header>
          <div v-if="!sessions.length" class="empty">
            <p>No sessions recorded yet.</p><span>Run the simulator or start a cycle — finished runs land here.</span>
          </div>
          <div v-else class="sess-table" role="table" aria-label="Drying sessions">
            <div class="sess-row head" role="row">
              <span role="columnheader"></span><span role="columnheader">Started</span><span role="columnheader">Planned</span>
              <span role="columnheader">Actual</span><span role="columnheader">End</span><span role="columnheader">RH</span>
            </div>
            <button v-for="s in sessions" :key="s.id" class="sess-row" role="row" :class="{ sel: picked.includes(s.id) }" @click="togglePick(s.id)">
              <span class="box" :class="{ on: picked.includes(s.id) }" aria-hidden="true"></span>
              <span class="mono">{{ fmtDate(s.start) }}</span>
              <span class="mono">{{ s.plannedMin }}m</span>
              <span class="mono">{{ s.actualMin }}m</span>
              <span><span class="reason-chip" :class="reasonKind(s.endReason)">{{ shortReason(s.endReason) }}</span></span>
              <span class="mono">{{ s.startRh.toFixed(0) }}→{{ s.endRh.toFixed(0) }}%</span>
            </button>
          </div>
          <p class="note sess-note">Last 40 runs stay in the Node-RED context · export all rows as CSV from Theme → Export.</p>
        </article>

        <article class="card replay-card">
          <header class="card-head">
            <h2>{{ picked.length === 2 ? 'Overlay compare' : picked.length === 1 ? 'Replay' : 'Replay' }}</h2>
            <span class="pill mono">{{ picked.length }}/2</span>
          </header>
          <div v-if="!picked.length" class="empty small"><p>Pick a session above.</p></div>
          <div v-else class="chart replay">
            <svg :viewBox="'0 0 ' + chartW + ' 240'" preserveAspectRatio="none" class="chart-svg" role="img" aria-label="Session replay chart">
              <g class="gridlines"><line v-for="n in 4" :key="'rg'+n" x1="0" :y1="n*60" :x2="chartW" :y2="n*60"/></g>
              <line class="refline" x1="0" :y1="180 - (45/100)*180" :x2="chartW" :y2="180 - (45/100)*180"/>
              <path v-for="(sr,i) in replaySeries" :key="i" :d="sr.d" :stroke="sr.color" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/>
            </svg>
            <div class="replay-legend">
              <span v-for="(sr,i) in replaySeries" :key="'l'+i"><i :style="{ background: sr.color }"></i>{{ sr.label }}</span>
            </div>
          </div>
          <p class="note">Curves are %RH over each run, normalised to its own duration.</p>
        </article>

        <article class="card heat-card">
          <header class="card-head">
            <div><h2>Drying calendar</h2><p class="note inline">Last 26 weeks · sessions per day</p></div>
            <span class="pill mono">{{ totalSessions }} total</span>
          </header>
          <div class="heat">
            <div class="heat-grid" role="img" :aria-label="totalSessions + ' sessions in the last 26 weeks'">
              <span v-for="(c,i) in calendar" :key="i" class="cell" :class="'lvl' + c.level" :title="c.date + ' · ' + c.count + ' sessions'"></span>
            </div>
            <div class="heat-key mono"><span>less</span><i class="lvl0"></i><i class="lvl1"></i><i class="lvl2"></i><i class="lvl3"></i><i class="lvl4"></i><span>more</span></div>
          </div>
          <div class="heat-stats">
            <div><span class="k">Total fan hours</span><b class="mono">{{ fanHours }} h</b></div>
            <div><span class="k">Busiest day</span><b class="mono">{{ busyDay }}</b></div>
            <div><span class="k">Success rate</span><b class="mono">{{ successRate }}%</b></div>
          </div>
        </article>

        <article class="card sched-card">
          <header class="card-head">
            <div><h2>Weekly schedule</h2><p class="note inline">Server-side cron · starts only when online</p></div>
            <button class="chip add" @click="addSchedule">+ Add slot</button>
          </header>
          <div v-if="!schedule.length" class="empty small"><p>No slots yet.</p><span>Add a weekly slot to dry on autopilot.</span></div>
          <div v-else class="sched-list">
            <div v-for="e in schedule" :key="e.id" class="sched-row" :class="{ off: !e.on }">
              <label class="switchline"><input type="checkbox" v-model="e.on" @change="pushSchedule"><span class="sr">Enable</span></label>
              <select v-model.number="e.dow" @change="pushSchedule" aria-label="Weekday">
                <option v-for="(d,i) in weekdays" :key="i" :value="i">{{ d }}</option>
              </select>
              <input type="time" v-model="e.time" @change="pushSchedule" aria-label="Start time">
              <select v-model.number="e.min" @change="pushSchedule" aria-label="Minutes">
                <option :value="60">60 min</option><option :value="90">90 min</option><option :value="120">120 min</option>
              </select>
              <button class="del" @click="removeSchedule(e.id)" aria-label="Remove slot">✕</button>
            </div>
          </div>
          <div class="next-run">
            <span class="k">Next scheduled run</span>
            <b class="mono">{{ nextRun }}</b>
            <span class="queue" :class="{ warn: queued }">{{ queued ? 'device offline — queued warning' : 'will fire on time' }}</span>
          </div>
        </article>

        <article class="card streak-card">
          <header class="card-head">
            <div><h2>Streaks &amp; badges</h2><p class="note inline">Habit rewards · estimate energy</p></div>
            <span class="pill mono">{{ earnedCount }}/{{ badges.length }}</span>
          </header>
          <div class="streak-grid">
            <div><span class="k">Current streak</span><b class="mono">{{ streakCurrent }}<em> d</em></b></div>
            <div><span class="k">Best streak</span><b class="mono">{{ streakBest }}<em> d</em></b></div>
            <div><span class="k">Fan hours</span><b class="mono">{{ fanHours }}<em> h</em></b></div>
            <div><span class="k">Energy est.</span><b class="mono">{{ energyLabel }}</b></div>
          </div>
          <div class="badges">
            <span v-for="b in badges" :key="b.id" class="badge-chip" :class="{ got: b.got }" :title="b.note">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m12 3 2.6 5.6 6.1.7-4.6 4.1 1.3 6-5.4-3.2-5.4 3.2 1.3-6L3.3 9.3l6.1-.7Z"/></svg>
              {{ b.label }}
            </span>
          </div>
          <p class="note">{{ energyLabel }} · ≈{{ costLabel }} — fan hours × your rated-draw setting ({{ watts }} W, {{ tariff }} per kWh). Not metered.</p>
        </article>

        <article class="card log-card">
          <header class="card-head">
            <div><h2>Mission log</h2><p class="note inline">This browser · newest first</p></div>
            <button v-if="log.length" class="chip ghost" @click="clearLog">Clear</button>
          </header>
          <ol v-if="log.length" class="log">
            <li v-for="e in log.slice(0, 40)" :key="e.id" :class="e.kind">
              <time class="mono">{{ fmtLogTime(e.at) }}</time><span>{{ e.text }}</span>
            </li>
          </ol>
          <div v-else class="empty small"><p>Log is empty.</p><span>Starts, finishes, faults, exports and theme changes land here.</span></div>
        </article>
      </section>

      <!-- ── DEVICE HEALTH ─────────────────────────────────────────── -->
      <section v-else-if="view==='health'" id="health">
        <article class="card health-hero">
          <header class="card-head"><div><h2>Device health</h2><p class="note inline">esp32-01 · DHT22 · firmware sd-1.4</p></div><span class="badge" :class="conn"><i class="dot"></i>{{ connLabel }}</span></header>
          <div class="health-grid">
            <div class="hstat"><span class="k">Broker</span><b class="mono">127.0.0.1</b><em class="mono">1883 · TCP · LWT on</em></div>
            <div class="hstat"><span class="k">Signal</span><b class="mono">{{ rssiLabel }}</b><em class="mono">{{ rssiQuality }}</em></div>
            <div class="hstat"><span class="k">Uptime</span><b class="mono">{{ uptimeLabel }}</b><em class="mono">since boot</em></div>
            <div class="hstat"><span class="k">Telemetry</span><b class="mono">{{ rateLabel }}</b><em class="mono">≈ 12 / min expected</em></div>
            <div class="hstat"><span class="k">Last seen</span><b class="mono">{{ lastSeenLabel }}</b><em class="mono">retained status</em></div>
            <div class="hstat"><span class="k">Faults</span><b class="mono">{{ faultCount }}</b><em class="mono">this session</em></div>
          </div>
        </article>

        <article class="card h-rssi">
          <header class="card-head"><h2>Link quality</h2><span class="pill mono">{{ rssiQuality }}</span></header>
          <div class="wifi-bars">
            <div v-for="n in 4" :key="n" class="wb" :class="{ on: n <= rssiBars }" :style="{ height: 16 + n * 14 + 'px' }"></div>
          </div>
          <div class="scale-mono mono"><span>-90</span><span>-75</span><span>-60</span><span>-45 dBm</span></div>
          <div class="rssi-block">
            <div class="spark-head"><span class="k">Last {{ rssiHist.length }} packets</span><span class="mono">{{ rssiDeltaLabel }}</span></div>
            <svg class="spark rssi-spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true"><polyline :points="rssiSpark"/></svg>
            <div class="rssi-stats">
              <div><span class="k">Avg</span><b class="mono">{{ rssiAvgLabel }}</b></div>
              <div><span class="k">Best</span><b class="mono">{{ rssiBestLabel }}</b></div>
              <div><span class="k">Worst</span><b class="mono">{{ rssiWorstLabel }}</b></div>
            </div>
          </div>
          <p class="note">RSSI is reported by the device in each telemetry packet.</p>
        </article>

        <article class="card h-topics">
          <header class="card-head"><h2>Topic map</h2><span class="pill mono">read-only</span></header>
          <ul class="topics mono">
            <li><b>telemetry</b><span>shoedryer/esp32-01/telemetry</span></li>
            <li><b>state</b><span>shoedryer/esp32-01/state</span><em>retained</em></li>
            <li><b>status</b><span>shoedryer/esp32-01/status</span><em>LWT</em></li>
            <li><b>cmd</b><span>shoedryer/esp32-01/cmd</span><em>START · STOP</em></li>
          </ul>
          <p class="note">Local Mosquitto broker on this laptop — no TLS, no credentials. LAN only.</p>
        </article>

        <article class="card h-access">
          <header class="card-head"><h2>Access &amp; automation</h2><span class="pill mono">{{ guest ? 'guest' : 'owner' }}</span></header>
          <dl class="facts">
            <div><dt>Read-only link</dt><dd class="mono">?guest=1</dd></div>
            <div><dt>Command limit</dt><dd class="mono">6 / min (server)</dd></div>
            <div><dt>Browser alerts</dt><dd class="mono">{{ notifyLabel }}</dd></div>
            <div><dt>Installable</dt><dd class="mono">{{ pwaState }}</dd></div>
          </dl>
          <div class="access-actions">
            <button class="btn-ghost" @click="copyGuestLink">Copy guest link</button>
            <button class="btn-ghost" @click="requestNotify">Enable alerts</button>
          </div>
          <p class="note">Telegram runs through env vars <span class="mono">SD_TELEGRAM_TOKEN</span> / <span class="mono">SD_TELEGRAM_CHAT</span>; leave them unset and the notify node no-ops. Auth belongs in a reverse proxy (or Node-RED <span class="mono">ui.middleware</span>) — the dashboard itself ships without login.</p>
        </article>
      </section>

    </div>

    <footer class="foot">
      <p class="mono">SD · phase 3 · v1.1</p>
    </footer>
  </main>

  <!-- ── mobile tab bar ────────────────────────────────────────────── -->
  <nav class="tabbar" aria-label="Sections">
    <button :class="{ 'is-on': view==='hero' }" @click="view='hero'" aria-label="Chamber"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 11 12 4l8 7v9H4v-9Z"/><path d="M9 20v-6h6v6"/></svg><span>Chamber</span></button>
    <button :class="{ 'is-on': view==='twin' }" @click="view='twin'" aria-label="Twin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="4"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/></svg><span>Twin</span></button>
    <button :class="{ 'is-on': view==='history' }" @click="view='history'" aria-label="History"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16v14H4z"/><path d="M4 10h16M9 5v14"/></svg><span>History</span></button>
    <button :class="{ 'is-on': view==='health' }" @click="view='health'" aria-label="Health"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M19 21V19a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v2M16 3H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z"/></svg><span>Health</span></button>
    <button @click="openSettings" aria-label="Theme"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21"/></svg><span>Theme</span></button>
  </nav>

  <!-- ── appearance sheet ──────────────────────────────────────────── -->
  <div v-if="settingsOpen" class="sheet-scrim" @click.self="settingsOpen = false">
    <section class="sheet" role="dialog" aria-modal="true" aria-label="Appearance">
      <header><h2>Appearance</h2><button class="icon-btn" @click="settingsOpen = false" aria-label="Close">✕</button></header>
      <p class="sheet-k">Theme</p>
      <div class="themes">
        <button v-for="t in themeList" :key="t.id" class="theme-opt" :class="{ on: theme === t.id }" @click="setTheme(t.id)" :aria-pressed="theme === t.id">
          <span class="swatch" :style="{ background: t.preview }"></span>{{ t.label }}
        </button>
      </div>
      <p class="sheet-k">Accent</p>
      <div class="accents">
        <button v-for="a in accents" :key="a" class="acc" :style="{ background: a }" :class="{ on: accent === a }" @click="setAccent(a)" :aria-label="'Accent ' + a" :aria-pressed="accent === a"></button>
      </div>
      <label class="switchline"><input type="checkbox" v-model="reduceMotion"><span>Reduce motion</span></label>
      <label class="switchline"><input type="checkbox" v-model="chimeOn" @change="savePrefs"><span>Chime on events</span></label>
      <label class="switchline"><input type="checkbox" :checked="guest" @change="toggleGuest"><span>Read-only guest mode</span></label>

      <p class="sheet-k">Energy estimate</p>
      <div class="pref-grid">
        <label><span>Rated draw (W)</span><input type="number" min="1" max="2000" inputmode="numeric" v-model.number="watts" @change="savePrefs"></label>
        <label><span>Tariff / kWh</span><input type="number" min="0" step="0.01" inputmode="decimal" v-model.number="tariff" @change="savePrefs"></label>
      </div>
      <p class="sheet-note">Energy = fan hours × rated draw × tariff. Both values are your inputs; the device does not report power.</p>

      <p class="sheet-k">Export &amp; access</p>
      <div class="sheet-actions">
        <button class="btn-ghost" @click="exportCsv">Sessions CSV</button>
        <button class="btn-ghost" @click="snapshot">Report PNG</button>
        <button class="btn-ghost" @click="copyGuestLink">Guest link</button>
        <button class="btn-ghost" @click="requestNotify">Browser alerts</button>
      </div>
      <p class="sheet-note">Theme, accent and these toggles are saved on this device. Toggling guest mode reloads the page with <span class="mono">?guest=1</span>.</p>
    </section>
  </div>

  <!-- ── command palette ──────────────────────────────────────────── -->
  <div v-if="paletteOpen" class="pal-scrim" @click.self="closePalette">
    <div class="pal" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="pal-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
        <input ref="palInput" v-model="palQuery" type="text" placeholder="Run a command…" aria-label="Search commands"
          @keydown.down.prevent="palMove(1)" @keydown.up.prevent="palMove(-1)" @keydown.enter.prevent="runAction(palActions[palIndex] && palActions[palIndex].id)">
        <kbd>esc</kbd>
      </div>
      <ul class="pal-list" role="listbox" aria-label="Commands">
        <li v-if="!palActions.length" class="pal-empty">No command matches “{{ palQuery }}”.</li>
        <li v-for="(a, i) in palActions" :key="a.id" role="option" :aria-selected="i === palIndex" :class="{ on: i === palIndex, off: a.disabled }">
          <button type="button" :disabled="a.disabled" @click="runAction(a.id)" @mouseenter="palIndex = i">
            <span>{{ a.label }}</span><em>{{ a.hint }}</em>
          </button>
        </li>
      </ul>
      <footer class="pal-foot mono"><span>↑↓ move</span><span>↵ run</span><span>{{ palActions.length }} results</span></footer>
    </div>
  </div>

  <!-- ── shortcuts sheet ──────────────────────────────────────────── -->
  <div v-if="shortcutsOpen" class="sheet-scrim" @click.self="shortcutsOpen = false">
    <section class="sheet sheet-narrow" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <header><h2>Keyboard</h2><button class="icon-btn" @click="shortcutsOpen = false" aria-label="Close">✕</button></header>
      <dl class="keys">
        <div><dt><kbd>Ctrl</kbd><kbd>K</kbd></dt><dd>Command palette (⌘K on Mac)</dd></div>
        <div><dt><kbd>?</kbd></dt><dd>This sheet</dd></div>
        <div><dt><kbd>Esc</kbd></dt><dd>Close overlay</dd></div>
        <div><dt><kbd>↑</kbd><kbd>↓</kbd></dt><dd>Move through palette results</dd></div>
        <div><dt><kbd>↵</kbd></dt><dd>Run the highlighted command</dd></div>
        <div><dt><kbd>Space</kbd></dt><dd>Hold Stop (keyboard) while a cycle runs</dd></div>
      </dl>
      <p class="sheet-note">Shortcuts only fire outside text fields.</p>
    </section>
  </div>

  <!-- ── toasts ───────────────────────────────────────────────────── -->
  <div class="toasts" aria-live="polite" aria-atomic="false">
    <div v-for="t in toasts" :key="t.id" class="toast" :class="t.kind"><i aria-hidden="true"></i><p>{{ t.text }}</p><button @click="dropToast(t.id)" aria-label="Dismiss">✕</button></div>
  </div>
</div>
</template>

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

<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

/* ── tokens ─────────────────────────────────────────────────────── */
.sd {
  --r: 24px;
  --bg: #04060D; --bg2: #070C16;
  --ink: #EAF1FC; --muted: #93A2B8; --faint: #5D6B82;
  --line: rgba(255,255,255,.10);
  --panel: linear-gradient(158deg, rgba(255,255,255,.062), rgba(255,255,255,.014));
  --state-1: #2A3648; --state-2: #131C2A; --state-ink: #DCE5F3;
  --shadow: 0 24px 60px -28px rgba(0,0,0,.9);
  --accent: #5CE1FF; --accent-2: #5CE1FF;
  --aura-a: #38506E; --aura-b: #54B8D6; --aura-c: #3C4E68;
  --good: #43E0A7; --warn: #FFB23E; --bad: #FF5A3C;
  --rail: 84px;
  color: var(--ink);
  background: var(--bg);
  font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
  min-height: 100dvh;
  position: relative;
  isolation: isolate;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
}
.sd.is-running { --state-1: #46DDF6; --state-2: #2B63F0; --state-ink: #02121A; --aura-a: #1B6CFF; --aura-b: #00E0F0; --aura-c: #2B4CFF }
.sd.is-done { --state-1: #FFC24D; --state-2: #FF8A1F; --state-ink: #1B0F00; --aura-a: #FF9F1C; --aura-b: #FFD166; --aura-c: #FF6B2C }
.sd.is-fault { --state-1: #FF7A45; --state-2: #FF2D1A; --state-ink: #180604; --aura-a: #FF3B1F; --aura-b: #FF7A45; --aura-c: #FF2D6F }

.sd[data-theme='cyber'] {
  --bg: #05000F; --bg2: #0B0018; --r: 12px;
  --accent: #FF2BD1; --accent-2: #B6FF2E; --ink: #F6E9FF; --muted: #B395C6; --faint: #7E6291;
  --line: rgba(255,43,209,.24); --panel: linear-gradient(158deg, rgba(255,43,209,.09), rgba(255,255,255,.012));
  --aura-a: #FF2BD1; --aura-b: #7A00FF; --aura-c: #B6FF2E;
}
.sd[data-theme='light'] {
  --bg: #EDF1F7; --bg2: #F7F9FC; --r: 24px;
  --ink: #0A1222; --muted: #4D5C72; --faint: #6C7A90;
  --line: rgba(10,18,34,.12); --panel: linear-gradient(158deg, rgba(255,255,255,.92), rgba(255,255,255,.62));
  --shadow: 0 22px 48px -30px rgba(16,30,54,.45);
  --aura-a: #7FB6FF; --aura-b: #9BE8FF; --aura-c: #CBB9FF;
}
.sd[data-theme='oled'] {
  --bg: #000; --bg2: #000; --r: 14px;
  --panel: linear-gradient(158deg, rgba(255,255,255,.055), rgba(255,255,255,.008));
  --line: rgba(255,255,255,.17); --aura-a: #0B2A3A; --aura-b: #06303C; --aura-c: #101010;
}
.sd[data-theme='light'] .slab { color: var(--state-ink) }

/* ── chrome ─────────────────────────────────────────────────────── */
.sd *, .sd *::before, .sd *::after { box-sizing: border-box }
.sd h2 { font-size: .78rem; letter-spacing: .13em; text-transform: uppercase; font-weight: 700; color: var(--muted); margin: 0 }
.sd p { margin: 0 }
.sd .mono { font-family: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace; font-variant-numeric: tabular-nums }
.sd .k { display: block; font-size: .66rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); font-weight: 600 }
.sd b { font-weight: 600 }
.sd button { font: inherit; color: inherit; cursor: pointer; background: none; border: 0 }
.sd :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 8px }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0) }

.aura { position: fixed; inset: 0; z-index: -2; overflow: hidden; pointer-events: none }
.blob { position: absolute; border-radius: 50%; filter: blur(90px); opacity: .5; will-change: transform }
.b1 { width: 42vw; height: 42vw; background: var(--aura-a); top: -14vw; left: 6vw; animation: drift 26s ease-in-out infinite alternate }
.b2 { width: 34vw; height: 34vw; background: var(--aura-b); top: 8vh; right: -10vw; opacity: .34; animation: drift 31s ease-in-out infinite alternate-reverse }
.b3 { width: 40vw; height: 30vw; background: var(--aura-c); bottom: -12vw; left: 24vw; opacity: .38; animation: drift 36s ease-in-out infinite alternate }
.b4 { width: 22vw; height: 22vw; background: var(--accent); top: 46vh; left: -8vw; opacity: .22 }
.sd.is-fault .blob { animation-duration: 2.6s; opacity: .6 }
.sd[data-theme='light'] .blob { opacity: .55; filter: blur(80px) }
.sd[data-theme='oled'] .blob { opacity: .28 }

.grain { position: fixed; inset: 0; z-index: -1; pointer-events: none; opacity: .05; mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E") }

@keyframes drift {
  0% { transform: translate3d(0,0,0) scale(1) }
  100% { transform: translate3d(4vw,5vh,0) scale(1.18) }
}

/* ── rail ───────────────────────────────────────────────────────── */
.rail { position: fixed; inset: 0 auto 0 0; width: var(--rail); display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 22px 0 18px; z-index: 20;
  background: linear-gradient(180deg, rgba(255,255,255,.045), rgba(255,255,255,.01)); border-right: 1px solid var(--line); backdrop-filter: blur(18px) }
.brand { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 13px; color: var(--state-ink); background: linear-gradient(140deg, var(--state-1), var(--state-2)); box-shadow: 0 10px 26px -12px var(--state-2); margin-bottom: 18px }
.brand svg { width: 23px; height: 23px }
.rail-btn { width: 58px; padding: 10px 4px; border-radius: 14px; display: grid; gap: 5px; justify-items: center; color: var(--faint); font-size: .6rem; font-weight: 600; letter-spacing: .04em; transition: .2s }
.rail-btn svg { width: 21px; height: 21px }
.rail-btn:hover { color: var(--ink); background: rgba(255,255,255,.06) }
.rail-btn.is-on { color: var(--accent); background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px var(--line) }
.rail-foot { margin-top: auto; font-size: .58rem; letter-spacing: .18em; color: var(--faint); writing-mode: vertical-rl }

/* ── layout ─────────────────────────────────────────────────────── */
.wrap { max-width: 1260px; margin: 0 auto; padding: 26px 34px 40px calc(var(--rail) + 34px) }
.top { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 20px }
.eyebrow { display: flex; align-items: center; gap: 10px; font-size: .68rem; letter-spacing: .17em; text-transform: uppercase; color: var(--faint); font-weight: 600 }
.tickmark { width: 22px; height: 1px; background: var(--accent) }
.top-actions { display: flex; align-items: center; gap: 10px }
.icon-btn { width: 38px; height: 38px; display: grid; place-items: center; border-radius: 11px; border: 1px solid var(--line); background: rgba(255,255,255,.04); color: var(--muted); transition: .2s }
.icon-btn svg { width: 18px; height: 18px }
.icon-btn:hover { color: var(--ink); transform: translateY(-1px) }

.grid { display: grid; grid-template-columns: repeat(12, minmax(0,1fr)); gap: 16px }
.hero { grid-column: span 8 }
.device { grid-column: span 4 }
.deck { grid-column: span 7 }
.count { grid-column: span 5 }
.gauge { grid-column: span 4 }
.brief { grid-column: span 4 }
.chart-card { grid-column: span 12 }

.card { position: relative; border-radius: var(--r); padding: 20px; background: var(--panel); backdrop-filter: blur(22px) saturate(130%); box-shadow: var(--shadow), inset 0 1px 0 rgba(255,255,255,.07); transition: transform .28s cubic-bezier(.2,.8,.3,1), box-shadow .28s; overflow: hidden }
.card::before { content: ''; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: linear-gradient(150deg, rgba(255,255,255,.26), rgba(255,255,255,.02) 42%, rgba(255,255,255,.14));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude }
.card::after { content: ''; position: absolute; top: 0; left: -60%; width: 45%; height: 100%; pointer-events: none; transform: skewX(-18deg); opacity: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.10), transparent); transition: opacity .2s }
.card:hover { transform: translateY(-3px) }
.card:hover::after { opacity: 1; animation: sweep .9s ease }
@keyframes sweep { from { left: -60% } to { left: 120% } }

.card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px }
.pill { font-size: .6rem; letter-spacing: .12em; text-transform: uppercase; padding: 5px 9px; border-radius: 999px; color: var(--muted); border: 1px solid var(--line); background: rgba(255,255,255,.045) }
.pill-warn { color: var(--warn); border-color: rgba(255,178,62,.4) }

/* ── hero ───────────────────────────────────────────────────────── */
.hero-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 16px }
.greet { font-size: 1.06rem; font-weight: 600 }
.hero-sub { font-size: .78rem; color: var(--muted); margin-top: 3px !important }
.badge { display: inline-flex; align-items: center; gap: 7px; font-size: .64rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; padding: 6px 10px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); white-space: nowrap }
.badge .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor }
.badge.online { color: var(--good); border-color: rgba(67,224,167,.34); background: rgba(67,224,167,.08) }
.badge.online .dot { animation: pulse 2s infinite }
.badge.stale { color: var(--warn); border-color: rgba(255,178,62,.34) }
.badge.offline { color: var(--bad); border-color: rgba(255,90,60,.36); background: rgba(255,90,60,.07) }
@keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 currentColor; opacity: 1 } 50% { box-shadow: 0 0 0 4px transparent; opacity: .5 } }

.slab { position: relative; border-radius: calc(var(--r) - 6px); padding: 22px 24px 18px; background: linear-gradient(150deg, var(--state-1), var(--state-2)); color: var(--state-ink); overflow: hidden; box-shadow: inset 0 1px 0 rgba(255,255,255,.28), 0 20px 40px -26px var(--state-2) }
.sd.is-fault .slab { animation: faultGlow 1.9s ease-in-out infinite }
@keyframes faultGlow { 0%,100% { box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 0 0 rgba(255,90,60,.4) } 50% { box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 0 34px 2px rgba(255,90,60,.34) } }
.slab-hatch { position: absolute; inset: 0; opacity: .16; background: repeating-linear-gradient(122deg, rgba(0,0,0,.5) 0 1px, transparent 1px 13px); mask-image: linear-gradient(105deg, #000 8%, transparent 42%) }
.slab-word { font-size: clamp(2.5rem, 5.4vw, 4.4rem); font-weight: 800; letter-spacing: -.035em; line-height: .94; text-transform: uppercase }
.slab-reason { margin-top: 8px !important; font-size: .86rem; font-weight: 600; opacity: .82; max-width: 34ch }
.slab-foot { margin-top: 16px; font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; opacity: .78 }
.slab-rail { display: grid; grid-template-columns: repeat(22, 1fr); gap: 3px; margin-top: 10px }
.slab-rail span { height: 3px; border-radius: 2px; background: rgba(0,0,0,.2) }
.slab-rail span.lit { background: var(--state-ink) }
.sd[data-theme='light'] .slab-rail span { background: rgba(255,255,255,.4) }

.hero-meta { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line) }
.hero-meta b { font-size: .8rem; font-weight: 500; display: block; margin-top: 4px }

/* ── device ─────────────────────────────────────────────────────── */
.rssi-row { display: flex; align-items: center; gap: 12px; padding: 12px 0 14px; border-bottom: 1px solid var(--line); margin-bottom: 12px }
.rssi-row b { display: block; font-size: .92rem }
.bars { display: flex; align-items: flex-end; gap: 3px; height: 24px }
.bars i { width: 5px; border-radius: 2px; background: rgba(255,255,255,.14) }
.bars i:nth-child(1) { height: 6px } .bars i:nth-child(2) { height: 11px } .bars i:nth-child(3) { height: 17px } .bars i:nth-child(4) { height: 24px }
.bars.q1 i:nth-child(-n+1), .bars.q2 i:nth-child(-n+2), .bars.q3 i:nth-child(-n+3), .bars.q4 i:nth-child(-n+4) { background: var(--accent) }
.bars.q1 i:nth-child(-n+1) { background: var(--bad) }
.facts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; margin: 0 }
.facts dd { margin: 3px 0 0; font-size: .78rem }
.note { font-size: .7rem; color: var(--faint); line-height: 1.5; margin-top: 12px !important }
.note.inline { margin-top: 3px !important }

/* ── deck ───────────────────────────────────────────────────────── */
.deck-buttons { display: grid; grid-template-columns: 1.35fr 1fr; gap: 12px }
.btn-start, .btn-stop { position: relative; display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 92px; border-radius: 18px; font-weight: 700; letter-spacing: .01em; transition: transform .12s cubic-bezier(.2,.8,.3,1), box-shadow .2s, opacity .2s; overflow: hidden }
.btn-start { background: linear-gradient(140deg, var(--accent), var(--accent-2)); color: #04121A; box-shadow: 0 18px 34px -20px var(--accent), inset 0 1px 0 rgba(255,255,255,.5) }
.sd[data-theme='cyber'] .btn-start { color: #12000F }
.btn-start svg { width: 24px; height: 24px }
.btn-start em, .btn-stop em { font-style: normal; font-size: .62rem; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; opacity: .66; font-family: 'JetBrains Mono', monospace }
.btn-start:not(:disabled):active { transform: scale(.975); box-shadow: inset 0 3px 12px rgba(0,0,0,.25) }
.btn-stop { border: 1px solid var(--line); background: rgba(255,255,255,.05); color: var(--ink) }
.btn-stop svg { width: 20px; height: 20px }
.btn-stop.armed { border-color: color-mix(in srgb, var(--bad) 45%, transparent); color: #FFC9BC }
.btn-stop:not(:disabled):hover { background: rgba(255,90,60,.1) }
.btn-stop.holding { transform: scale(.98) }
.hold-fill { position: absolute; inset: 0 auto 0 0; background: rgba(255,90,60,.26); transition: width .08s linear }
.btn-start:disabled, .btn-stop:disabled { opacity: .42; cursor: not-allowed }
.why { font-size: .72rem; color: var(--warn); margin-top: 10px !important; line-height: 1.5 }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px }
.chip { border: 1px solid var(--line); border-radius: 999px; padding: 8px 14px; font-size: .76rem; color: var(--muted); background: rgba(255,255,255,.04); transition: .18s; font-weight: 600 }
.chip:hover { color: var(--ink); border-color: rgba(255,255,255,.28) }
.chip.on { background: var(--accent); color: #04121A; border-color: transparent }
.chip.ghost { background: transparent; font-size: .68rem; padding: 6px 10px; color: var(--faint) }
.chip.custom { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px }
.chip.custom input { width: 48px; background: none; border: 0; color: var(--ink); font: inherit; font-size: .78rem }
.chip.custom input::placeholder { color: var(--faint) }
.chip.custom input::-webkit-outer-spin-button, .chip.custom input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0 }
.presets { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--line) }
.preset { display: grid; justify-items: start; gap: 3px; padding: 10px 12px; border-radius: 14px; border: 1px solid transparent; color: var(--faint); transition: .18s; text-align: left }
.preset svg { width: 34px; height: 14px; opacity: .8 }
.preset b { font-size: .76rem; color: var(--muted); font-weight: 600 }
.preset span { font-size: .62rem; letter-spacing: .06em }
.preset:hover { background: rgba(255,255,255,.05); color: var(--ink) }
.preset.on { border-color: var(--line); background: rgba(255,255,255,.07) }
.preset.on b { color: var(--ink) }

/* ── countdown ring ─────────────────────────────────────────────── */
.ring-wrap { position: relative; display: grid; place-items: center; padding: 4px 0 8px }
.ring { width: min(100%, 228px); transform: rotate(-90deg) }
.ring-track { fill: none; stroke: rgba(255,255,255,.09); stroke-width: 12 }
.ring-fill { fill: none; stroke-width: 12; stroke-linecap: round; transition: stroke-dashoffset .6s ease }
.ring-ticks line { stroke: rgba(255,255,255,.18); stroke-width: 1.4 }
.ring-mid { position: absolute; text-align: center; display: grid; gap: 2px }
.ring-mid b { font-size: 2.1rem; font-weight: 700; letter-spacing: -.02em }
.ring-mid span { font-size: .68rem; color: var(--faint) }
.ring-mid em { font-style: normal; font-size: .64rem; color: var(--muted); letter-spacing: .08em; text-transform: uppercase }

/* ── gauges ─────────────────────────────────────────────────────── */
.gwrap { position: relative; display: grid; place-items: center; padding: 2px 0 0 }
.gauge-svg { width: 100%; max-width: 186px; transform: rotate(-90deg) }
.gt { fill: none; stroke: rgba(255,255,255,.09); stroke-width: 14; stroke-dasharray: 358 999; stroke-linecap: round }
.gf { fill: none; stroke-width: 14; stroke-linecap: round; transition: stroke-dashoffset .7s cubic-bezier(.2,.8,.3,1) }
.gzone { fill: none; stroke: rgba(255,90,60,.55); stroke-width: 14; stroke-linecap: round; stroke-dasharray: 36 999 }
.gmark { stroke: var(--ink); stroke-width: 2; opacity: .55 }
.gmark.target { stroke: var(--good); opacity: .9 }
.gmid { position: absolute; display: flex; align-items: baseline; justify-content: center; gap: 2px }
.gmid b { font-size: 2rem; font-weight: 700; letter-spacing: -.03em; line-height: 1 }
.unit { font-size: .8rem; color: var(--faint); font-weight: 600 }
.spark { width: 100%; height: 32px; margin-top: 12px; overflow: visible }
.spark polyline { fill: none; stroke: var(--accent); stroke-width: 1.6; opacity: .75; vector-effect: non-scaling-stroke }
.gauge-note { font-size: .7rem; color: var(--faint); margin-top: 6px !important; line-height: 1.45; min-height: 2.9em }
.zone { font-size: .62rem; color: var(--faint); letter-spacing: .06em; text-transform: uppercase }

/* ── brief ──────────────────────────────────────────────────────── */
.brief-row { display: flex; align-items: center; gap: 10px; margin-bottom: 14px }
.brief-row b { font-size: 1.5rem }
.reason-chip { font-size: .64rem; padding: 5px 9px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); line-height: 1.35 }
.reason-chip.good { color: var(--good); border-color: rgba(67,224,167,.35) }
.reason-chip.bad { color: var(--bad); border-color: rgba(255,90,60,.35) }

/* ── chart ──────────────────────────────────────────────────────── */
.chart-head { align-items: flex-start }
.seg { display: flex; gap: 2px; padding: 3px; border-radius: 11px; border: 1px solid var(--line); background: rgba(0,0,0,.16) }
.seg-btn { padding: 6px 11px; border-radius: 8px; font-size: .68rem; font-weight: 600; color: var(--faint); transition: .18s }
.seg-btn:hover { color: var(--ink) }
.seg-btn.on { background: var(--accent); color: #04121A }
.legend { display: flex; flex-wrap: wrap; gap: 16px; margin: 4px 0 8px }
.lg { display: inline-flex; align-items: center; gap: 7px; font-size: .68rem; color: var(--muted) }
.lg.dim { color: var(--faint) }
.sw { width: 14px; height: 3px; border-radius: 2px }
.sw.t { background: #FFD166 } .sw.h { background: var(--accent) }
.sw.ref { background: repeating-linear-gradient(90deg, var(--good) 0 3px, transparent 3px 6px) }
.sw.cut { background: repeating-linear-gradient(90deg, var(--bad) 0 3px, transparent 3px 6px) }
.chart { position: relative; height: 268px; margin-top: 6px; touch-action: pan-y }
.chart-svg { width: 100%; height: 100%; display: block; overflow: visible }
.gridlines line { stroke: rgba(255,255,255,.055); stroke-width: 1 }
.refline { stroke: var(--good); stroke-width: 1.4; stroke-dasharray: 5 6; opacity: .65 }
.cutline { stroke: var(--bad); stroke-width: 1.4; stroke-dasharray: 5 6; opacity: .5 }
.line { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke }
.line.h { stroke: var(--accent) } .line.t { stroke: #FFD166; stroke-width: 1.6; stroke-dasharray: 4 3 }
.cross { stroke: rgba(255,255,255,.3); stroke-width: 1 }
.hf { fill: var(--accent); stroke: var(--bg); stroke-width: 2 }
.hf.t { fill: #FFD166 }
.tip { position: absolute; top: 10px; display: grid; gap: 3px; padding: 8px 10px; border-radius: 10px; background: rgba(4,6,13,.9); border: 1px solid var(--line); backdrop-filter: blur(10px); pointer-events: none; font-size: .68rem }
.tip b { font-size: .6rem; color: var(--faint); letter-spacing: .1em }
.chart-empty { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; font-size: .78rem; color: var(--faint); line-height: 1.7 }
.chart-empty span { font-size: .7rem; opacity: .7 }
.sk { background: linear-gradient(100deg, rgba(255,255,255,.05) 20%, rgba(255,255,255,.14) 40%, rgba(255,255,255,.05) 60%); background-size: 220% 100%; animation: shimmer 1.5s linear infinite; border-radius: 12px }
.sk-chart { width: min(640px, 80%); height: 130px }
@keyframes shimmer { from { background-position: 120% 0 } to { background-position: -120% 0 } }

/* ── foot ───────────────────────────────────────────────────────── */
.foot { display: flex; flex-wrap: wrap; gap: 10px 24px; justify-content: space-between; margin-top: 26px; padding-top: 16px; border-top: 1px solid var(--line); font-size: .68rem; color: var(--faint) }
.foot .mono { letter-spacing: .14em; font-size: .6rem; text-transform: uppercase }

/* ── tabbar ─────────────────────────────────────────────────────── */
.tabbar { display: none }

/* ── sheet ──────────────────────────────────────────────────────── */
.sheet-scrim { position: fixed; inset: 0; z-index: 60; background: rgba(2,4,9,.6); backdrop-filter: blur(6px); display: grid; place-items: end end; padding: 18px }
.sheet { width: min(360px, 100%); border-radius: 22px; padding: 18px; background: color-mix(in srgb, var(--bg2) 92%, transparent); border: 1px solid var(--line); box-shadow: var(--shadow); animation: rise .32s cubic-bezier(.2,.8,.3,1) }
.sheet header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px }
.sheet h2 { color: var(--ink) }
.sheet-k { font-size: .64rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); margin: 14px 0 8px !important; font-weight: 700 }
.themes { display: grid; gap: 6px }
.theme-opt { display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 11px; border: 1px solid transparent; font-size: .78rem; color: var(--muted); text-align: left }
.theme-opt:hover { background: rgba(255,255,255,.05) }
.theme-opt.on { border-color: var(--line); color: var(--ink); background: rgba(255,255,255,.06) }
.swatch { width: 34px; height: 22px; border-radius: 6px; border: 1px solid rgba(255,255,255,.2) }
.accents { display: flex; gap: 9px }
.acc { width: 26px; height: 26px; border-radius: 50%; border: 2px solid transparent; box-shadow: 0 0 0 1px rgba(255,255,255,.25) }
.acc.on { border-color: var(--bg); box-shadow: 0 0 0 2px var(--accent) }
.switchline { display: flex; align-items: center; gap: 9px; margin-top: 16px; font-size: .78rem; color: var(--muted) }
.sheet-note { font-size: .66rem; color: var(--faint); margin-top: 12px !important; line-height: 1.5 }
@keyframes rise { from { transform: translateY(18px); opacity: 0 } }

/* ── toasts ─────────────────────────────────────────────────────── */
.toasts { position: fixed; z-index: 70; right: 20px; bottom: 20px; display: grid; gap: 8px; justify-items: end }
.toast { display: flex; align-items: center; gap: 10px; padding: 11px 13px; border-radius: 13px; background: rgba(8,12,20,.92); border: 1px solid var(--line); backdrop-filter: blur(14px); box-shadow: var(--shadow); font-size: .76rem; max-width: 320px; animation: rise .3s cubic-bezier(.2,.8,.3,1) }
.toast i { width: 7px; height: 7px; border-radius: 50%; background: var(--accent) }
.toast.good i { background: var(--good) } .toast.bad i { background: var(--bad) } .toast.info i { background: var(--accent) }
.toast button { color: var(--faint); font-size: .7rem; padding: 2px 4px }
.sd[data-theme='light'] .toast { background: rgba(255,255,255,.95); color: var(--ink) }
.sd[data-theme='light'] .tip { background: rgba(255,255,255,.96); color: var(--ink) }

/* ── responsive ─────────────────────────────────────────────────── */
@media (max-width: 1080px) {
  .hero, .deck { grid-column: span 12 }
  .device, .count, .gauge, .brief { grid-column: span 6 }
  .hero-meta { margin-top: 14px }
}
@media (max-width: 760px) {
  :root { --rail: 0px }
  .sd { --r: 20px }
  .rail { display: none }
  .wrap { padding: 18px 14px 104px }
  .grid { gap: 12px }
  .hero, .device, .deck, .count, .gauge, .brief, .chart-card { grid-column: span 12 }
  .tabbar { position: fixed; z-index: 40; left: 12px; right: 12px; bottom: 12px; display: grid; grid-template-columns: repeat(4, 1fr); padding: 8px; border-radius: 20px; background: rgba(8,12,20,.86); border: 1px solid var(--line); backdrop-filter: blur(18px); box-shadow: var(--shadow) }
  .tabbar button { display: grid; justify-items: center; gap: 4px; padding: 7px 4px; border-radius: 13px; color: var(--faint); font-size: .58rem; font-weight: 600 }
  .tabbar svg { width: 19px; height: 19px }
  .tabbar .is-on { color: var(--accent); background: rgba(255,255,255,.07) }
  .sd[data-theme='light'] .tabbar { background: rgba(255,255,255,.9) }
  .toasts { right: 12px; left: 12px; bottom: 86px; justify-items: stretch }
  .toast { max-width: none }
  .slab-word { font-size: 2.7rem }
  .chart { height: 210px }
  .sheet-scrim { place-items: end stretch; padding: 10px }
}

@media (prefers-reduced-motion: reduce) {
  .sd *, .sd *::before, .sd *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; scroll-behavior: auto !important }
}
.sd.no-motion .blob { animation: none }

/* ══ PHASE 2 ADDITIONS ═══════════════════════════════════════════ */

/* view sections are sub-grids so cards keep the 12-col rhythm */
.grid > section { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(12, minmax(0,1fr)); gap: 16px; }

/* ── digital twin ─────────────────────────────────────────────── */
.twin-card { grid-column: span 8 }
.est { grid-column: span 4 }
.twin { position: relative; border-radius: 16px; overflow: hidden; background: radial-gradient(120% 90% at 50% 0%, rgba(92,225,255,.07), transparent 60%) }
.chamber { width: 100%; height: auto; display: block }
.shell { stroke: rgba(255,255,255,.14); stroke-width: 1 }
.inner { fill: rgba(255,255,255,.018); stroke: rgba(255,255,255,.07); stroke-width: 1 }
.fan { transform-box: view-box }
.fan.spin { animation: fanSpin 1.15s linear infinite }
.fan-wrap .fan:nth-child(2) { animation-direction: reverse }
@keyframes fanSpin { to { transform: rotate(360deg) } }
.fan-hub { fill: rgba(255,255,255,.05); stroke: rgba(255,255,255,.22); stroke-width: 1 }
.blades ellipse { fill: rgba(255,255,255,.14); stroke: rgba(255,255,255,.28); stroke-width: .8 }
.particle { fill: var(--accent); opacity: 0; animation: fall 1.7s linear infinite; animation-play-state: paused }
.particle.active { animation-play-state: running }
@keyframes fall { 0% { transform: translateY(0); opacity: 0 } 12% { opacity: .75 } 100% { transform: translateY(112px); opacity: 0 } }
.mist { fill: url(#mist); transition: opacity .8s ease }
.shoe { fill: rgba(255,255,255,.13); stroke: rgba(255,255,255,.3); stroke-width: 1 }
.sole { stroke: rgba(255,255,255,.22); stroke-width: 1.4 }
.thermo > rect:first-child { fill: rgba(255,255,255,.07); stroke: rgba(255,255,255,.18) }
.mercury { fill: url(#mercury); transition: y .6s ease, height .6s ease }
.bulb { fill: #FF5A3C; opacity: .85 }
.dht rect { fill: rgba(255,255,255,.06); stroke: rgba(255,255,255,.2) }
.dht text { fill: var(--faint); font-size: 9px; font-family: 'JetBrains Mono', monospace; letter-spacing: .08em }
.dht.blink rect { animation: dhtBlink .26s ease }
@keyframes dhtBlink { 50% { fill: var(--accent) } }
.twin-label { fill: var(--faint); font-size: 9px; letter-spacing: .16em; font-family: 'JetBrains Mono', monospace }
.twin.fault .chamber { animation: faultFlicker .55s steps(2) infinite }
@keyframes faultFlicker { 50% { opacity: .55; filter: drop-shadow(0 0 14px rgba(255,60,40,.55)) } }
.twin-strip { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line) }
.twin-strip b { display: block; font-size: .8rem; margin-top: 3px; font-weight: 500 }

.est-chip { font-size: .56rem; letter-spacing: .14em; text-transform: uppercase; padding: 4px 8px; border-radius: 999px; color: var(--warn); border: 1px solid rgba(255,178,62,.3); background: rgba(255,178,62,.08); white-space: nowrap }
.facts.wide { grid-template-columns: 1fr 1fr }
.eta { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; padding: 6px 0 2px }
.eta b { font-size: 2.1rem; letter-spacing: -.03em; line-height: 1 }
.conf { font-size: .56rem; letter-spacing: .1em; text-transform: uppercase; padding: 4px 8px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted) }
.conf.low { color: var(--warn); border-color: rgba(255,178,62,.4) }
.minibars { display: flex; align-items: flex-end; gap: 4px; height: 54px; margin-top: 12px }
.minibars span { flex: 1; min-height: 4px; border-radius: 3px 3px 0 0; background: linear-gradient(to top, var(--accent), transparent); opacity: .72 }
.speed-num { font-size: 1.9rem; letter-spacing: -.02em }
.speed-gauge { height: 10px; border-radius: 99px; background: rgba(255,255,255,.08); overflow: hidden; margin: 12px 0 6px }
.speed-gauge span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--accent), #43E0A7); transition: width .5s ease }
.speed-scale { display: flex; justify-content: space-between; font-size: .58rem; color: var(--faint) }
.hints ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px }
.hints li { display: flex; gap: 9px; font-size: .76rem; line-height: 1.45; color: var(--muted) }
.hints li i { width: 6px; height: 6px; border-radius: 50%; margin-top: 6px; flex: 0 0 auto; background: var(--accent) }
.hints li.warn i { background: var(--warn) }
.hints li.bad i { background: var(--bad) }

/* ── history ──────────────────────────────────────────────────── */
.sess-card { grid-column: span 7 }
.replay-card { grid-column: span 5 }
.heat-card { grid-column: span 7 }
.sched-card { grid-column: span 5 }
.sess-table { display: grid; gap: 2px; overflow-x: auto; padding-bottom: 4px }
.sess-row { display: grid; grid-template-columns: 20px 1.5fr .7fr .7fr 1fr 1.2fr; align-items: center; gap: 8px; padding: 9px 8px; border-radius: 10px; text-align: left; font-size: .75rem; color: var(--muted); width: 100%; min-width: 520px; cursor: pointer; transition: background .15s }
.sess-row.head { font-size: .56rem; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); padding: 0 8px 4px; cursor: default }
.sess-row:not(.head):hover { background: rgba(255,255,255,.05); color: var(--ink) }
.sess-row.sel { background: rgba(92,225,255,.09); box-shadow: inset 0 0 0 1px rgba(92,225,255,.25); color: var(--ink) }
.sess-row .box { width: 13px; height: 13px; border-radius: 4px; border: 1px solid var(--line); background: rgba(255,255,255,.03) }
.sess-row .box.on { background: var(--accent); border-color: var(--accent) }
.sess-row .reason-chip { white-space: nowrap }
.replay .chart-svg { height: 214px }
.replay-legend { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 8px; font-size: .68rem; color: var(--muted) }
.replay-legend i { display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 6px; vertical-align: middle }
.empty { text-align: center; padding: 30px 10px; color: var(--faint); font-size: .8rem; line-height: 1.7 }
.empty span { display: block; font-size: .7rem; opacity: .75; margin-top: 2px }
.empty.small { padding: 18px 10px }
.heat-grid { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, 11px); grid-auto-columns: 11px; gap: 3px; overflow-x: auto; padding-bottom: 4px }
.cell { border-radius: 2px; background: rgba(255,255,255,.05) }
.cell.lvl1 { background: rgba(92,225,255,.22) }
.cell.lvl2 { background: rgba(92,225,255,.42) }
.cell.lvl3 { background: rgba(92,225,255,.65) }
.cell.lvl4 { background: var(--accent) }
.heat-key { display: flex; align-items: center; gap: 4px; justify-content: flex-end; margin-top: 10px; font-size: .56rem; color: var(--faint) }
.heat-key i { width: 10px; height: 10px; border-radius: 2px; background: rgba(255,255,255,.06) }
.heat-key i.lvl1 { background: rgba(92,225,255,.22) }
.heat-key i.lvl2 { background: rgba(92,225,255,.42) }
.heat-key i.lvl3 { background: rgba(92,225,255,.65) }
.heat-key i.lvl4 { background: var(--accent) }
.heat-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line) }
.heat-stats b { display: block; margin-top: 3px; font-size: .9rem; font-weight: 500 }
.sched-row { display: grid; grid-template-columns: 26px 1fr 1.05fr .9fr 26px; gap: 8px; align-items: center; padding: 9px 0; border-bottom: 1px solid var(--line) }
.sched-row.off { opacity: .45 }
.sched-row .switchline { margin: 0 }
.sched-row select, .sched-row input[type='time'] { width: 100%; background: rgba(255,255,255,.05); border: 1px solid var(--line); color: var(--ink); border-radius: 9px; padding: 7px 8px; font: inherit; font-size: .74rem }
.del { color: var(--faint); font-size: .72rem }
.del:hover { color: var(--bad) }
.chip.add { background: rgba(92,225,255,.12); border-color: rgba(92,225,255,.35); color: var(--accent) }
.next-run { display: grid; gap: 4px; margin-top: 14px; padding: 12px; border-radius: 12px; background: rgba(255,255,255,.04); border: 1px solid var(--line) }
.next-run b { font-size: .95rem; font-weight: 600 }
.queue { font-size: .6rem; letter-spacing: .08em; text-transform: uppercase; color: var(--good) }
.queue.warn { color: var(--warn) }

/* ── health ───────────────────────────────────────────────────── */
.health-hero { grid-column: span 12 }
#health .card:not(.health-hero) { grid-column: span 6 }
.health-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-top: 6px }
.hstat b { display: block; font-size: .95rem; margin: 4px 0 2px; font-weight: 500 }
.hstat em { font-style: normal; font-size: .6rem; color: var(--faint) }
.wifi-bars { display: flex; align-items: flex-end; gap: 10px; height: 92px; margin: 14px 0 6px }
.wb { flex: 1; border-radius: 6px 6px 2px 2px; background: rgba(255,255,255,.07); transition: background .3s }
.wb.on { background: linear-gradient(to top, var(--accent), #43E0A7) }
.scale-mono { display: flex; justify-content: space-between; font-size: .58rem; color: var(--faint) }
.topics { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px }
.topics li { display: grid; gap: 2px; padding-bottom: 8px; border-bottom: 1px solid var(--line) }
.topics b { font-size: .56rem; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); font-weight: 600 }
.topics span { font-size: .72rem; color: var(--muted); word-break: break-all }
.topics em { font-style: normal; font-size: .56rem; color: var(--accent) }
.note.warn { color: var(--warn) }

/* ── responsive ───────────────────────────────────────────────── */
@media (max-width: 1080px) {
  .twin-card, .sess-card, .heat-card { grid-column: span 12 }
  .est, .replay-card, .sched-card { grid-column: span 6 }
  #health .card:not(.health-hero) { grid-column: span 6 }
  .health-grid { grid-template-columns: repeat(2,1fr) }
}
@media (max-width: 760px) {
  .grid > section { gap: 12px }
  .twin-card, .est, .sess-card, .replay-card, .heat-card, .sched-card, .health-hero, #health .card:not(.health-hero) { grid-column: span 12 }
  .twin-strip { grid-template-columns: repeat(2,1fr) }
  .health-grid { grid-template-columns: repeat(2,1fr) }
  .heat-stats { grid-template-columns: 1fr 1fr }
  .sched-row { grid-template-columns: 26px 1fr 1fr 26px; grid-row-gap: 6px }
  .sched-row select:last-of-type { grid-column: 2 / 4 }
}
@media (prefers-reduced-motion: reduce) {
  .fan.spin, .particle.active, .dht.blink rect, .twin.fault .chamber { animation: none !important }
}
.sd.no-motion .fan.spin, .sd.no-motion .particle.active, .sd.no-motion .dht.blink rect, .sd.no-motion .twin.fault .chamber { animation: none !important }
/* ══ PHASE 3 ADDITIONS ══════════════════════════════════════════ */

/* ── hero: at-a-glance strip ──────────────────────────────────── */
.insights { grid-column: span 12 }
.insight-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 4px }
.insight { padding: 14px 16px; border-radius: 16px; background: rgba(255,255,255,.035); border: 1px solid var(--line); display: grid; gap: 4px; min-width: 0 }
.insight b { font-size: 1.7rem; line-height: 1.05; letter-spacing: -.02em; color: var(--ink); font-weight: 600 }
.insight b em { font-style: normal; font-size: .8rem; color: var(--faint); letter-spacing: 0 }
.insight-date { font-size: 1rem !important; font-weight: 500 !important; line-height: 1.4 !important; overflow-wrap: anywhere }
.insight-sub { font-size: .62rem; color: var(--faint); letter-spacing: .02em }
.chip.guest { color: var(--warn); border-color: rgba(255,178,62,.4); background: rgba(255,178,62,.08); white-space: nowrap }
.toast.warn i { background: var(--warn) }

/* ── history: streaks + mission log ───────────────────────────── */
.streak-card { grid-column: span 5 }
.log-card { grid-column: span 7 }
.streak-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 6px 0 16px; padding-bottom: 14px; border-bottom: 1px solid var(--line) }
.streak-grid b { display: block; font-size: 1.45rem; font-weight: 600; margin-top: 4px; letter-spacing: -.02em }
.streak-grid b em { font-style: normal; font-size: .7rem; color: var(--faint) }
.badges { display: flex; flex-wrap: wrap; gap: 7px }
.badge-chip { display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px; border: 1px dashed var(--line); color: var(--faint); font-size: .68rem; font-weight: 600; opacity: .65; transition: .2s }
.badge-chip svg { width: 13px; height: 13px; flex: 0 0 auto }
.badge-chip.got { opacity: 1; color: var(--ink); border-style: solid; border-color: color-mix(in srgb, var(--accent) 45%, transparent); background: color-mix(in srgb, var(--accent) 12%, transparent) }
.badge-chip.got svg { color: var(--accent) }
.log { list-style: none; margin: 0; padding: 0; max-height: 306px; overflow-y: auto; display: grid; gap: 2px }
.log li { display: grid; grid-template-columns: 70px 1fr; gap: 10px; align-items: baseline; padding: 7px 10px; border-left: 2px solid var(--line); border-radius: 0 8px 8px 0; font-size: .74rem; color: var(--muted) }
.log li time { font-size: .6rem; color: var(--faint); white-space: nowrap }
.log li.ok { border-left-color: rgba(67,224,167,.55) }
.log li.warn { border-left-color: rgba(255,178,62,.6) }
.log li.bad { border-left-color: rgba(255,90,60,.65) }
.log li.cmd { border-left-color: color-mix(in srgb, var(--accent) 60%, transparent); color: var(--ink) }

/* ── health: three-up small cards ─────────────────────────────── */
#health .card:not(.health-hero) { grid-column: span 4 }
.access-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px }
.btn-ghost { padding: 8px 11px; border-radius: 10px; border: 1px solid var(--line); background: rgba(255,255,255,.04); color: var(--muted); font-size: .7rem; font-weight: 600; transition: .18s; text-align: center }
.btn-ghost:hover { color: var(--ink); border-color: color-mix(in srgb, var(--accent) 45%, transparent); background: color-mix(in srgb, var(--accent) 9%, transparent) }

/* ── settings sheet: energy + exports ─────────────────────────── */
.pref-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px }
.pref-grid label { display: grid; gap: 5px; font-size: .64rem; color: var(--faint); letter-spacing: .06em; text-transform: uppercase }
.pref-grid input { width: 100%; background: rgba(255,255,255,.05); border: 1px solid var(--line); color: var(--ink); border-radius: 9px; padding: 8px 9px; font: inherit; font-size: .78rem; letter-spacing: 0 }
.sheet-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px }
.sheet .switchline + .switchline { margin-top: 10px }

/* ── shortcuts ────────────────────────────────────────────────── */
.sheet.sheet-narrow { width: min(430px, 100%) }
.keys { margin: 4px 0 0; display: grid; gap: 2px }
.keys > div { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center; padding: 9px 2px; border-bottom: 1px solid var(--line) }
.keys dt { order: 2; display: flex; gap: 4px; margin: 0 }
.keys dd { order: 1; margin: 0; font-size: .76rem; color: var(--muted) }
kbd { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: .64rem; padding: 3px 6px; border-radius: 6px; border: 1px solid var(--line); background: rgba(255,255,255,.06); color: var(--muted) }

/* ── command palette ──────────────────────────────────────────── */
.pal-scrim { position: fixed; inset: 0; z-index: 70; background: rgba(2,4,9,.64); backdrop-filter: blur(8px); display: grid; place-items: start center; padding: 12vh 16px 16px }
.pal { width: min(620px, 100%); border-radius: 20px; border: 1px solid var(--line); background: color-mix(in srgb, var(--bg2) 94%, transparent); box-shadow: var(--shadow); overflow: hidden; animation: rise .26s cubic-bezier(.2,.8,.3,1) }
.pal-search { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--line) }
.pal-search svg { width: 18px; height: 18px; color: var(--faint); flex: 0 0 auto }
.pal-search input { flex: 1; min-width: 0; background: none; border: 0; outline: none; color: var(--ink); font: inherit; font-size: .92rem }
.pal-search input::placeholder { color: var(--faint) }
.pal-search kbd { text-transform: uppercase }
.pal-list { list-style: none; margin: 0; padding: 6px; max-height: min(52vh, 420px); overflow-y: auto }
.pal-list li button { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 12px; border-radius: 11px; text-align: left; color: var(--muted); font-size: .8rem; transition: background .12s, color .12s }
.pal-list li button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
.pal-list li button em { font-style: normal; font-size: .62rem; letter-spacing: .08em; text-transform: uppercase; color: var(--faint); flex: 0 0 auto }
.pal-list li.on button { background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--ink); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent) }
.pal-list li.off button { opacity: .4 }
.pal-empty { padding: 22px 14px; text-align: center; color: var(--faint); font-size: .8rem }
.pal-foot { display: flex; gap: 16px; padding: 9px 16px; border-top: 1px solid var(--line); color: var(--faint); font-size: .58rem; letter-spacing: .1em; text-transform: uppercase }
.pal-foot span:last-child { margin-left: auto }

/* light theme surfaces */
.sd[data-theme='light'] .pal { background: rgba(255,255,255,.97) }
.sd[data-theme='light'] .insight { background: rgba(255,255,255,.7) }
.sd[data-theme='light'] .pal-scrim { background: rgba(20,32,52,.32) }
.sd[data-theme='light'] .badge-chip.got { background: color-mix(in srgb, var(--accent) 16%, #fff) }

/* ── responsive ───────────────────────────────────────────────── */
@media (max-width: 1080px) {
  .streak-card, .log-card { grid-column: span 6 }
  .insight-grid { grid-template-columns: repeat(2, 1fr) }
  #health .card:not(.health-hero) { grid-column: span 6 }
}
@media (max-width: 760px) {
  .insights, .streak-card, .log-card { grid-column: span 12 }
  .streak-grid { grid-template-columns: 1fr 1fr }
  .insight-grid { grid-template-columns: 1fr 1fr }
  .insight b { font-size: 1.45rem }
  .pal-scrim { padding: 8vh 10px 10px }
  .pal-list { max-height: 60vh }
  .log { max-height: 260px }
  .pref-grid, .sheet-actions { grid-template-columns: 1fr 1fr }
}
@media (max-width: 420px) {
  .insight-grid { grid-template-columns: 1fr }
  .pref-grid { grid-template-columns: 1fr }
}
@media (prefers-reduced-motion: reduce) {
  .pal { animation: none !important }
}
/* ── LAYOUT FIX (Dashboard 2.0) ────────────────────────────────────
   Tujuan: template mengisi seluruh halaman, satu scrollbar (halaman),
   tidak ada kartu yang terpotong, tetap enak di 360 / 768 / 1280 / 1920.
   File ini di-append setelah base/extra/phase3, jadi boleh menimpa.
   ───────────────────────────────────────────────────────────────── */

/* full-bleed: konten memakai lebar layar, di ultra-wide dibatasi 1600px & di tengah */
.wrap { max-width: 1600px; width: 100%; }

/* satu scrollbar: tidak ada kotak scroll di dalam halaman */
.log { max-height: none; overflow: visible; }

/* chart mengikuti lebar kartu (aspect-ratio), bukan tinggi px mati.
   width:100% wajib — tanpa itu min-height + aspect-ratio membuat lebar ikut membesar. */
.chart { width: 100%; height: auto; aspect-ratio: 1000 / 268; min-height: 190px; }

/* tabel sesi / heatmap tidak boleh memaksa scroll horizontal di dalam kartu */
.sess-table { overflow-x: visible; }
.heat-grid { overflow-x: visible; }

/* grid boleh menyusut: anak grid/flex wajib min-width:0 */
.grid > section > .card,
.insight, .hstat, .facts > div, .twin-strip > div { min-width: 0; }
.card { min-width: 0; }

/* teks panjang dipotong rapi, bukan melebar keluar kartu */
.card-head h2, .eyebrow, .greet, .hero-sub, .note { overflow-wrap: anywhere; }

/* ── 360 px: satu kolom, nav bawah, kontrol ditumpuk ─────────────── */
@media (max-width: 760px) {
  /* 5 tab, bukan 4 — kalau tidak, tab kelima turun ke baris baru dan nav jadi dobel tinggi */
  .tabbar { grid-template-columns: repeat(5, 1fr); }
}
@media (max-width: 520px) {
  .top { flex-wrap: wrap; align-items: flex-start; row-gap: 10px; }
  .top-actions { flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
  .eyebrow { width: 100%; }
  .deck-buttons { grid-template-columns: 1fr; }
  .btn-start, .btn-stop { min-height: 74px; }
  .presets { grid-template-columns: 1fr; }
  .hero-meta, .twin-strip, .streak-grid, .heat-stats { grid-template-columns: 1fr 1fr; }
  .insight-grid, .health-grid { grid-template-columns: 1fr 1fr; }
  .facts, .facts.wide { grid-template-columns: 1fr 1fr; }
  .slab-word { font-size: clamp(2rem, 11vw, 2.6rem); }
  /* tabel sesi jadi kartu bertumpuk, tanpa min-width 520px */
  .sess-row { min-width: 0; grid-template-columns: 16px 1fr auto; row-gap: 3px; }
  .sess-row.head { display: none; }
  .sess-row > span:nth-child(5),
  .sess-row > span:nth-child(6) { grid-column: 2 / 4; }
  /* heatmap: bungkus ke baris, bukan scroll samping */
  .heat-grid { grid-auto-flow: row; grid-template-columns: repeat(auto-fit, minmax(9px, 1fr)); grid-template-rows: none; }
  .pal-scrim { padding: 6vh 10px 10px; }
}

/* ── 768 px: dua kolom ──────────────────────────────────────────── */
@media (min-width: 521px) and (max-width: 1080px) {
  .gauge, .brief, .device, .count, .est, .replay-card, .sched-card, .streak-card, .log-card { grid-column: span 6; }
  .hero, .deck, .twin-card, .sess-card, .heat-card, .chart-card, .insights { grid-column: span 12; }
}

/* ── 1280 px: bento 3–4 kolom ──────────────────────────────────── */
@media (min-width: 1081px) {
  .grid { gap: 18px; }
}

/* ── 1920 px: jangan melar berlebihan ──────────────────────────── */
@media (min-width: 1600px) {
  .wrap { padding-left: calc(var(--rail) + 44px); padding-right: 48px; }
  .grid { gap: 20px; }
  .gauge-svg { max-width: 210px; }
}
/* ══ PIXEL POLISH (16 Des) ══════════════════════════════════════════
   Ditambahkan paling akhir (setelah base/extra/phase3/layout) supaya
   menang di cascade. Isi:
   1. rail 88px: logo + label nav muat, pill aktif membungkus ikon+teks
   2. kartu flex-column: tidak ada ruang kosong di bawah konten
   3. tiap halaman pakai grid-template-areas -> tiap baris pas 100%
   4. grid mengisi tinggi viewport (min-height:100dvh), footer nempel
   5. digital twin (caption pill di dalam frame) diurus di bagian 5
   ────────────────────────────────────────────────────────────────── */

/* ── 1. rail / nav ───────────────────────────────────────────────── */
.sd { --rail: 96px; }
.rail { width: var(--rail); padding: 20px 0 16px; gap: 6px; }
.brand { width: 82px; max-width: calc(100% - 10px); height: 48px; border-radius: 16px; margin-bottom: 14px; }
.brand svg { width: 24px; height: 24px; }
.rail-btn {
  width: 82px; max-width: calc(100% - 10px);
  padding: 10px 8px; border-radius: 16px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; text-align: center;
  font-size: .7rem; line-height: 1.1; letter-spacing: 0;
}
.rail-btn svg { width: 22px; height: 22px; flex: 0 0 auto; }
.rail-btn span { display: block; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rail-btn.is-on { background: rgba(255,255,255,.09); }

/* ── 2. halaman: satu kolom flex, grid mengisi sisa tinggi ───────── */
.wrap { display: flex; flex-direction: column; min-height: 100dvh; padding-bottom: 26px; }
.top { flex: 0 0 auto; }
.grid {
  flex: 1 1 auto;
  display: grid; grid-template-columns: minmax(0,1fr);
  grid-auto-rows: minmax(min-content, 1fr);
  min-height: 0;
}
.grid > section {
  grid-column: auto;
  display: grid; grid-template-columns: repeat(12, minmax(0,1fr));
  /* baris = tinggi konten masing-masing; kalau halaman pendek, sisa tinggi
     dibagi rata ke baris auto oleh align-content: stretch (bukan 1fr, yang
     memaksa semua baris setinggi baris tertinggi). */
  grid-auto-rows: auto;
  align-content: stretch;
  gap: 16px; min-height: 0;
}
.foot { flex: 0 0 auto; margin-top: 18px; padding-top: 14px; }

/* ── 2b. kartu = flex column; isi kartu yang fleksibel mengisi sisa ─ */
.card { display: flex; flex-direction: column; justify-content: flex-start; min-height: 0; }
.card > .card-head { flex: 0 0 auto; }

/* hero / chamber */
.hero .slab { flex: 1 1 auto; display: flex; flex-direction: column; }
.hero .slab-word { margin-top: auto; }
.hero .slab-foot { margin-top: auto; }
.hero .slab-rail { margin-top: 10px; }

.device .rssi-row, .device .facts { flex: 0 0 auto; }
.device .dev-trend {
  flex: 1 1 auto; display: flex; flex-direction: column; justify-content: flex-end;
  gap: 4px; margin-top: 12px; min-height: 48px;
}
.device .note { margin-top: 10px; }
.spark-head {
  display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
  font-size: .62rem; color: var(--faint); letter-spacing: .06em;
}
.spark-head .k { font-size: .58rem; }
.spark-head .mono { font-size: .62rem; color: var(--muted); letter-spacing: 0; }
.rssi-spark { flex: 1 1 auto; height: auto; min-height: 26px; max-height: 60px; margin-top: 0; }
.rssi-spark polyline { stroke: var(--accent); }

.deck .deck-buttons { flex: 1 1 auto; min-height: 92px; max-height: 132px; align-items: stretch; }
.deck .presets { flex: 0 0 auto; margin-top: auto; }

.count .ring-wrap { flex: 1 1 auto; min-height: 158px; padding: 2px 0; }
.count .ring { width: 100%; height: 100%; max-width: 206px; max-height: 206px; }
.count .count-foot { flex: 0 0 auto; }
.count-stats {
  flex: 0 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
  margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line);
}
.count-stats .k { font-size: .58rem; }
.count-stats b { display: block; margin-top: 3px; font-size: .82rem; font-weight: 500; }

.gauge .gwrap { flex: 1 1 auto; display: grid; place-items: center; min-height: 124px; padding: 2px 0 0; }
.gauge .gauge-svg { width: min(100%, 186px); height: auto; }
.gauge .spark { flex: 0 0 auto; }
.gauge .gauge-note { min-height: 0; margin-top: 8px; }

.brief .brief-row { flex: 0 0 auto; }
.brief .facts { flex: 1 1 auto; align-content: space-evenly; }
.brief .note { margin-top: 10px; }

.chart-card .chart { flex: 1 1 auto; min-height: 230px; }

.insights .insight-grid { flex: 1 1 auto; align-items: stretch; }
.insights .insight { display: flex; flex-direction: column; justify-content: space-between; }

/* ── 3. grid-template-areas per halaman (desktop >= 1081) ────────── */
#hero {
  grid-template-areas:
    "hero hero hero hero hero hero hero hero device device device device"
    "deck deck deck deck deck deck deck count count count count count"
    "gtemp gtemp gtemp gtemp grh grh grh grh brief brief brief brief"
    "chart chart chart chart chart chart chart chart chart chart chart chart"
    "insights insights insights insights insights insights insights insights insights insights insights insights";
}
#hero > .card { grid-column: auto; grid-row: auto; }
#hero > .card.hero { grid-area: hero; }
#hero > .card.device { grid-area: device; }
#hero > .card.deck { grid-area: deck; }
#hero > .card.count { grid-area: count; }
#hero > .card.gtemp { grid-area: gtemp; }
#hero > .card.grh { grid-area: grh; }
#hero > .card.brief { grid-area: brief; }
#hero > .card.chart-card { grid-area: chart; }
#hero > .card.insights { grid-area: insights; }

#twin {
  grid-template-areas:
    "twin twin twin twin twin twin twin twin psych psych psych psych"
    "eta eta eta eta speed speed speed speed hints hints hints hints";
}
#twin > .card { grid-column: auto; grid-row: auto; }
#twin > .card.twin-card { grid-area: twin; }
#twin > .card.psych { grid-area: psych; }
#twin > .card.eta-card { grid-area: eta; }
#twin > .card.speed { grid-area: speed; }
#twin > .card.hints { grid-area: hints; }

#history {
  grid-template-areas:
    "sess sess sess sess sess sess sess replay replay replay replay replay"
    "heat heat heat heat heat heat heat sched sched sched sched sched"
    "streak streak streak streak streak log log log log log log log";
}
#history > .card { grid-column: auto; grid-row: auto; }
#history > .card.sess-card { grid-area: sess; }
#history > .card.replay-card { grid-area: replay; }
#history > .card.heat-card { grid-area: heat; }
#history > .card.sched-card { grid-area: sched; }
#history > .card.streak-card { grid-area: streak; }
#history > .card.log-card { grid-area: log; }

#health {
  grid-template-areas:
    "hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero"
    "hrssi hrssi hrssi hrssi htopics htopics htopics htopics haccess haccess haccess haccess";
}
#health > .card.health-hero { grid-area: hhero; }
#health > .card.h-rssi { grid-area: hrssi; }
#health > .card.h-topics { grid-area: htopics; }
#health > .card.h-access { grid-area: haccess; }

/* ── 3b. isi kartu non-hero ──────────────────────────────────────── */
.twin-card { padding-top: 24px; }
.twin-card .twin { flex: 1 1 auto; min-height: 240px; display: flex; align-items: center; justify-content: center; }
.twin-card .chamber { width: 100%; height: 100%; max-height: none; }
.twin-card .twin-strip { flex: 0 0 auto; }

.est.psych .facts.wide { flex: 1 1 auto; align-content: space-evenly; }
.est.eta-card .minibars { flex: 1 1 auto; height: auto; min-height: 56px; }
.est.eta-card .mini-empty { flex: 1 1 auto; display: grid; place-items: center; text-align: center; margin-top: 10px; }
.est.eta-card .note { margin-top: 10px; }
.est.eta-card .note.mono { margin-top: 0; }
.est.speed .speed { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; }
.est.hints ul { flex: 1 1 auto; align-content: space-evenly; }
.est.hints > .note:last-child { margin-top: auto; }

.sess-card .sess-table { flex: 1 1 auto; align-content: start; }
.sess-card .empty { flex: 1 1 auto; display: grid; place-content: center; gap: 4px; }
.sess-card .sess-note { margin-top: auto; }

.replay-card .empty.small { flex: 1 1 auto; display: grid; place-content: center; }
.replay-card .chart.replay { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 0; }
.replay-card .chart-svg { flex: 1 1 auto; height: auto; min-height: 190px; width: 100%; }
.replay-card .replay-legend { flex: 0 0 auto; margin-top: 8px; }

.heat-card .heat { flex: 1 1 auto; display: flex; flex-direction: column; min-height: 0; }
.heat-card .heat-grid {
  flex: 1 1 auto; min-height: 96px;
  grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr);
  grid-template-rows: repeat(7, minmax(0, 1fr));
  overflow: visible;
}
.heat-card .heat-stats { flex: 0 0 auto; }
.heat-card .heat-key { flex: 0 0 auto; }

.sched-card .sched-list { flex: 1 1 auto; align-content: start; }
.sched-card .empty.small { flex: 1 1 auto; display: grid; place-content: center; }
.sched-card .next-run { margin-top: auto; }

.streak-card > .note { margin-top: auto; }

.log-card .log { flex: 1 1 auto; align-content: start; }
.log-card .empty.small { flex: 1 1 auto; display: grid; place-content: center; }

.health-hero .health-grid { flex: 1 1 auto; align-content: space-evenly; }
.h-rssi .wifi-bars { flex: 0 0 auto; }
.h-rssi .rssi-block {
  flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center;
  gap: 6px; margin-top: 12px; min-height: 54px;
}
.h-rssi .rssi-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
  padding-top: 10px; border-top: 1px solid var(--line);
}
.h-rssi .rssi-stats .k { font-size: .58rem; }
.h-rssi .rssi-stats b { display: block; margin-top: 3px; font-size: .82rem; font-weight: 500; }
.h-rssi .note { margin-top: 10px; }
.h-topics .topics { flex: 1 1 auto; align-content: space-evenly; }
.h-access .facts { flex: 1 1 auto; align-content: space-evenly; }

/* ── 4. digital twin: thermometer + caption pill ─────────────────── */
.thermo .tick { stroke: rgba(255,255,255,.22); stroke-width: 1; stroke-linecap: round; }
.thermo .tick.major { stroke: rgba(255,255,255,.42); stroke-width: 1.2; }
.mercury-bulb { fill: url(#mercury); }
.bulb-ring { fill: none; stroke: rgba(255,255,255,.18); stroke-width: 1; }
.twin-cap rect { fill: rgba(4,6,13,.78); stroke: rgba(255,255,255,.14); stroke-width: 1; }
.twin-cap text {
  fill: var(--muted); font-size: 8.5px; font-family: 'JetBrains Mono', monospace;
  letter-spacing: .14em;
}
.sd[data-theme='light'] .twin-cap rect { fill: rgba(255,255,255,.86); }

/* ── 5. tablet 521–1080: dua kolom, tanpa sel bastard ───────────── */
@media (max-width: 1080px) and (min-width: 521px) {
  #hero {
    grid-template-areas:
      "hero hero hero hero hero hero hero hero hero hero hero hero"
      "device device device device device device count count count count count count"
      "deck deck deck deck deck deck deck deck deck deck deck deck"
      "gtemp gtemp gtemp gtemp gtemp gtemp grh grh grh grh grh grh"
      "brief brief brief brief brief brief brief brief brief brief brief brief"
      "chart chart chart chart chart chart chart chart chart chart chart chart"
      "insights insights insights insights insights insights insights insights insights insights insights insights";
  }
  #twin {
    grid-template-areas:
      "twin twin twin twin twin twin twin twin twin twin twin twin"
      "psych psych psych psych psych psych eta eta eta eta eta eta"
      "speed speed speed speed speed speed hints hints hints hints hints hints";
  }
  #history {
    grid-template-areas:
      "sess sess sess sess sess sess sess sess sess sess sess sess"
      "replay replay replay replay replay replay replay replay replay replay replay replay"
      "heat heat heat heat heat heat sched sched sched sched sched sched"
      "streak streak streak streak streak streak log log log log log log";
  }
  #health {
    grid-template-areas:
      "hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero hhero"
      "hrssi hrssi hrssi hrssi hrssi hrssi htopics htopics htopics htopics htopics htopics"
      "haccess haccess haccess haccess haccess haccess haccess haccess haccess haccess haccess haccess";
  }
  .twin-card .twin { min-height: 220px; }
}

/* ── 5b. ultra-wide: gauge naik sedikit, tidak ikut melar ───────── */
@media (min-width: 1600px) {
  .gauge .gauge-svg { width: min(100%, 220px); }
  .chart-card .chart { min-height: 300px; }
}

/* ── 6. phone <= 760: satu kolom, urutan dokumen ─────────────────── */
@media (max-width: 760px) {
  .wrap { padding-bottom: 96px; min-height: 100dvh; }
  #hero, #twin, #history, #health {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: none;
    grid-auto-rows: auto;
  }
  /* nama area harus dilepas per kartu: selector ber-id+2-class menang atas
     aturan area di atas, kalau tidak semua kartu jatuh ke kolom implisit. */
  #hero > .card.hero, #hero > .card.device, #hero > .card.deck, #hero > .card.count,
  #hero > .card.gtemp, #hero > .card.grh, #hero > .card.brief,
  #hero > .card.chart-card, #hero > .card.insights,
  #twin > .card.twin-card, #twin > .card.psych, #twin > .card.eta-card, #twin > .card.speed, #twin > .card.hints,
  #history > .card.sess-card, #history > .card.replay-card, #history > .card.heat-card,
  #history > .card.sched-card, #history > .card.streak-card, #history > .card.log-card,
  #health > .card.health-hero, #health > .card.h-rssi,
  #health > .card.h-topics, #health > .card.h-access {
    grid-area: auto; grid-column: 1 / -1; grid-row: auto;
  }
  .twin-card { padding-top: 20px; }
  .twin-card .twin { min-height: 190px; }
  .heat-card .heat-grid {
    grid-auto-flow: row; grid-template-columns: repeat(auto-fit, minmax(11px, 1fr));
    grid-template-rows: none; grid-auto-columns: auto;
  }
  .count .ring-wrap { min-height: 190px; }
  .card > .card-head { margin-bottom: 10px; }
}

</style>
