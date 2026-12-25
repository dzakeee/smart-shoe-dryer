#!/usr/bin/env python3
"""Generate the Smart Shoe Dryer diagrams as SVG (block + schematic)."""
import os

OUT = os.path.dirname(os.path.abspath(__file__))
INK = "#1f2933"
ACC = "#0b5cad"
BG = "#ffffff"
FILL = "#eef3f8"

def esc(s):
    return (s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))

def text(x, y, s, size=13, anchor="middle", weight="400", color=INK, family="Segoe UI, Arial, sans-serif"):
    return (f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" '
            f'font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{esc(s)}</text>')

def box(x, y, w, h, lines, size=13, fill=FILL, stroke=INK, rx=8, lh=None):
    lh = lh or size + 4
    out = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="1.6"/>']
    total = len(lines) * lh
    cy = y + h / 2 - total / 2 + size
    for i, ln in enumerate(lines):
        out.append(text(x + w / 2, cy + i * lh, ln, size=size, weight="600" if i == 0 else "400"))
    return "\n".join(out)

def line(pts, color=INK, w=1.8, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    p = " ".join(f"{a},{b}" for a, b in pts)
    return f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{w}"{d}/>'

def arrow(pts, color=INK, w=1.8, dash=None):
    out = line(pts, color, w, dash)
    (x1, y1), (x2, y2) = pts[-2], pts[-1]
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    L, W = 12, 5.5
    ax, ay = x2 - L * math.cos(ang), y2 - L * math.sin(ang)
    p1 = (ax - W * math.sin(ang), ay + W * math.cos(ang))
    p2 = (ax + W * math.sin(ang), ay - W * math.cos(ang))
    out += (f'\n<polygon points="{x2},{y2} {p1[0]:.1f},{p1[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}" '
            f'fill="{color}"/>')
    return out

def dot(x, y, r=3.6):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'

def res_h(x, y, w=32, h=12):
    return (line([(x, y), (x + w, y)], w=1.8) +
            f'<rect x="{x + 4}" y="{y - h / 2}" width="{w - 8}" height="{h}" fill="{BG}" stroke="{INK}" stroke-width="1.6"/>')

def res_v(x, y, h=32, w=12):
    return (line([(x, y), (x, y + h)], w=1.8) +
            f'<rect x="{x - w / 2}" y="{y + 4}" width="{w}" height="{h - 8}" fill="{BG}" stroke="{INK}" stroke-width="1.6"/>')

def gnd(x, y, label="GND"):
    return (line([(x, y), (x, y + 8)], w=1.8) +
            f'<line x1="{x - 13}" y1="{y + 8}" x2="{x + 13}" y2="{y + 8}" stroke="{INK}" stroke-width="2"/>'
            f'<line x1="{x - 8}" y1="{y + 14}" x2="{x + 8}" y2="{y + 14}" stroke="{INK}" stroke-width="2"/>'
            f'<line x1="{x - 3}" y1="{y + 20}" x2="{x + 3}" y2="{y + 20}" stroke="{INK}" stroke-width="2"/>'
            + text(x, y + 34, label, size=10, color="#52606d"))

def fan(cx, cy, r=38, label=""):
    blades = ""
    import math
    for k in range(4):
        a = math.radians(k * 90 + 20)
        blades += (f'<path d="M{cx},{cy} Q{cx + r * 0.75 * math.cos(a) - 6},{cy + r * 0.55 * math.sin(a)} '
                   f'{cx + r * 0.9 * math.cos(a + 0.5)},{cy + r * 0.9 * math.sin(a + 0.5)}" '
                   f'fill="none" stroke="{INK}" stroke-width="1.4"/>')
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{BG}" stroke="{INK}" stroke-width="1.8"/>'
            + blades + f'<circle cx="{cx}" cy="{cy}" r="4" fill="{INK}"/>'
            + (text(cx, cy + r + 16, label, size=11, color="#52606d") if label else ""))

def diode_up(x, y_top, y_bot):
    """Flyback diode: cathode bar at top, anode at bottom."""
    mid_t, mid_b = y_top, y_top + 34
    return (line([(x, y_top), (x, mid_t)], w=1.8) +
            f'<line x1="{x - 10}" y1="{mid_t}" x2="{x + 10}" y2="{mid_t}" stroke="{INK}" stroke-width="2"/>'
            f'<polygon points="{x - 10},{mid_b} {x + 10},{mid_b} {x},{mid_t + 1}" fill="{BG}" stroke="{INK}" stroke-width="1.8"/>'
            + line([(x, mid_b), (x, y_bot)], w=1.8))

def svg(w, h, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            f'<rect width="{w}" height="{h}" fill="{BG}"/>\n{body}\n</svg>')

# ------------------------------------------------------------------ BLOCK DIAGRAM
def block_diagram():
    b = []
    b.append(text(540, 34, "SMART SHOE DRYER — BLOCK DIAGRAM", size=19, weight="700"))
    b.append(text(540, 56, "ESP32-based smart shoe dryer with temperature/humidity monitoring and IoT integration",
                  size=12, color="#52606d"))

    b.append(box(60, 90, 170, 70, ["DHT22 Sensor", "temperature + RH", "(inside cabinet)"]))
    b.append(box(330, 90, 200, 70, ["ESP32 DevKit V1", "local control logic", "(Arduino IDE)"]))
    b.append(box(620, 90, 180, 70, ["MOSFET Driver", "1 channel", "(logic level)"]))
    b.append(box(860, 90, 200, 70, ["2x DC Fan 12V", "top of cabinet", "(parallel, 1 channel)"]))

    b.append(box(60, 250, 170, 70, ["Power Adapter", "12V / 2A"]))
    b.append(box(60, 380, 170, 70, ["LM2596 Buck", "12V to 5V"]))
    b.append(box(620, 250, 180, 62, ["Wi-Fi 2.4 GHz", "(router / access point)"]))
    b.append(box(620, 360, 180, 62, ["MQTT Broker", "(Mosquitto)"]))
    b.append(box(860, 250, 200, 80, ["Node-RED", "Dashboard 2.0", "(user interface)"]))
    b.append(box(860, 400, 200, 62, ["User / Browser", "monitor + remote", "ON / OFF"]))

    b.append(arrow([(230, 125), (330, 125)]))
    b.append(text(280, 115, "sensor data", size=10, color=ACC))
    b.append(text(280, 145, "GPIO4", size=10, color="#52606d"))

    b.append(arrow([(530, 125), (620, 125)]))
    b.append(text(575, 115, "control", size=10, color=ACC))
    b.append(text(575, 145, "GPIO26", size=10, color="#52606d"))

    b.append(arrow([(800, 125), (860, 125)]))
    b.append(text(830, 115, "switched", size=10, color=ACC))
    b.append(text(830, 145, "12V", size=10, color="#52606d"))

    b.append(line([(145, 250), (145, 220)]))
    b.append(arrow([(145, 330), (145, 376)], color="#52606d"))
    b.append(text(155, 305, "12V", size=10, anchor="start", color="#52606d"))

    b.append(arrow([(230, 415), (250, 415), (250, 175), (350, 175), (350, 160)]))
    b.append(text(244, 170, "5V", size=10, anchor="end", color="#52606d"))

    b.append(line([(230, 285), (270, 285), (270, 200), (1030, 200), (1030, 160)], dash="6 4", color=ACC))
    b.append(text(1012, 190, "12V supply bus to fan + MOSFET drain", size=10, anchor="end", color=ACC))

    # ESP32 <-> access point: one vertical link (crosses the 12V bus, no junction)
    b.append(arrow([(575, 200), (575, 250)], color="#52606d"))
    b.append(arrow([(575, 200), (575, 160)], color="#52606d"))
    b.append(text(562, 238, "Wi-Fi", size=10, anchor="end", color="#52606d"))

    b.append(arrow([(710, 312), (710, 360)]))
    b.append(text(720, 340, "MQTT", size=10, anchor="start", color=ACC))

    b.append(arrow([(800, 391), (830, 391), (830, 330), (860, 330)]))
    b.append(arrow([(860, 315), (830, 315), (830, 380), (800, 380)]))
    b.append(text(845, 305, "publish", size=10, anchor="middle", color=ACC))

    b.append(arrow([(960, 330), (960, 400)]))
    b.append(text(970, 370, "HTTP", size=10, anchor="start", color=ACC))

    b.append(box(60, 500, 1000, 74,
                 ["Automatic control runs on the ESP32: if Wi-Fi, MQTT broker or Node-RED is unavailable,",
                  "the drying cycle still starts, runs and stops on schedule. Dashboard is monitoring + optional override."],
                 size=12, fill="#f7fafc", stroke="#9aa5b1"))
    return svg(1120, 600, "\n".join(b))

# ------------------------------------------------------------------ SCHEMATIC
def schematic():
    s = []
    W, H = 1300, 820
    s.append(text(650, 34, "SMART SHOE DRYER — SCHEMATIC DIAGRAM", size=19, weight="700"))
    s.append(text(650, 56, "ESP32 DevKit V1 · DHT22 · logic-level N-MOSFET · 2x DC fan 12V", size=12, color="#52606d"))

    RAIL = 90
    # +12V rail with fuse and switch
    s.append(line([(200, RAIL), (320, RAIL)]))
    s.append(f'<rect x="320" y="{RAIL - 10}" width="60" height="20" rx="4" fill="{BG}" stroke="{INK}" stroke-width="1.6"/>')
    s.append(text(350, RAIL - 16, "F1  2A", size=11))
    s.append(line([(380, RAIL), (430, RAIL)]))
    s.append(line([(430, RAIL), (492, RAIL - 22)]))
    s.append(dot(430, RAIL))
    s.append(dot(500, RAIL))
    s.append(line([(500, RAIL), (1210, RAIL)]))
    s.append(text(470, RAIL + 26, "SW1", size=11))
    s.append(text(255, RAIL - 16, "+12V", size=11, color=ACC, weight="700"))
    s.append(text(1105, 74, "2x 12V DC fan (parallel, 1 channel)", size=10, color="#52606d"))

    # adapter
    s.append(box(120, 140, 170, 92, ["POWER", "ADAPTER", "12V / 2A"], size=12))
    s.append(line([(205, 140), (205, RAIL)]))
    s.append(dot(205, RAIL))
    s.append(gnd(205, 232))

    # LM2596 buck converter (4 terminals)
    s.append(box(545, 170, 110, 122, ["LM2596", "buck"], size=12))
    s.append(text(600, 190, "IN+", size=10, color="#52606d"))
    s.append(text(600, 282, "OUT-", size=10, color="#52606d"))
    s.append(text(648, 222, "OUT+", size=10, anchor="end", color="#52606d"))
    s.append(text(548, 246, "IN-", size=10, anchor="start", color="#52606d"))
    s.append(line([(600, 170), (600, RAIL)]))
    s.append(dot(600, RAIL))
    s.append(line([(600, 292), (600, 306)]))
    s.append(gnd(600, 306))
    s.append(line([(545, 250), (525, 250), (525, 300), (600, 300)]))
    s.append(dot(600, 300))
    s.append(line([(655, 225), (700, 225), (700, 340)]))
    s.append(text(712, 308, "5V", size=10, anchor="start", color=ACC))

    # ESP32 board
    s.append(f'<rect x="560" y="340" width="290" height="320" rx="10" fill="{FILL}" stroke="{INK}" stroke-width="1.8"/>')
    s.append(text(705, 372, "ESP32 DevKit V1", size=13, weight="700"))
    s.append(text(712, 336, "VIN (5V)", size=10, anchor="start", color="#52606d"))
    for y, lbl in [(420, "3V3"), (470, "GPIO4"), (520, "GND")]:
        s.append(text(572, y - 6, lbl, size=10, anchor="start", color="#52606d"))
    for y, lbl in [(440, "GPIO26"), (600, "GPIO2")]:
        s.append(text(838, y - 6, lbl, size=10, anchor="end", color="#52606d"))
    s.append(text(790, 652, "GPIO27", size=10, anchor="end", color="#52606d"))
    s.append(text(705, 620, "(GPIO2 = on-board LED)", size=9, color="#9aa5b1"))

    # DHT22
    s.append(box(300, 390, 120, 170, [], fill=FILL))
    s.append(text(360, 415, "DHT22", size=13, weight="700"))
    s.append(text(360, 445, "sensor", size=10, color="#52606d"))
    for y, lbl in [(420, "VCC"), (470, "DATA"), (520, "GND")]:
        s.append(text(414, y - 6, lbl, size=10, anchor="end", color="#52606d"))
    s.append(line([(420, 420), (560, 420)]))
    s.append(line([(420, 470), (560, 470)]))
    s.append(line([(420, 520), (560, 520)]))
    s.append(res_v(500, 420, h=50))
    s.append(dot(500, 420)); s.append(dot(500, 470))
    s.append(text(508, 448, "R1 10k", size=10, anchor="end"))
    s.append(dot(540, 520))
    s.append(line([(540, 520), (540, 540)]))
    s.append(gnd(540, 540))

    # MOSFET (gate left, drain top-right, source bottom-right)
    s.append(text(1000, 412, "Q1  IRLZ44N", size=11, weight="600"))
    s.append(line([(940, 455), (940, 545)]))
    for y1, y2 in [(455, 478), (486, 514), (522, 545)]:
        s.append(line([(952, y1), (952, y2)], w=2.6))
    s.append(line([(930, 500), (940, 500)]))
    s.append(line([(952, 465), (985, 465), (985, 380)]))
    s.append(line([(952, 535), (965, 535), (965, 555)]))
    s.append(gnd(965, 555))
    # gate network
    s.append(line([(850, 440), (870, 440), (870, 500)]))
    s.append(res_h(870, 500, w=34))
    s.append(line([(904, 500), (930, 500)]))
    s.append(dot(918, 500))
    s.append(line([(918, 500), (918, 545)]))
    s.append(res_v(918, 545, h=44))
    s.append(gnd(918, 592))
    s.append(text(894, 528, "R2 220R", size=10))
    s.append(text(905, 568, "R3 10k", size=10, anchor="end"))

    # fan bus, fans, flyback diodes
    s.append(line([(985, 380), (1210, 380)]))
    for x in (1055, 1160):
        s.append(dot(x, RAIL))
        s.append(line([(x, RAIL), (x, 150)]))
        s.append(fan(x, 190, 38, "FAN"))
        s.append(line([(x, 230), (x, 380)]))
        s.append(dot(x, 380))
    for x, name in [(1015, "D1"), (1210, "D2")]:
        if x != 1210:
            s.append(dot(x, RAIL))
        s.append(line([(x, RAIL), (x, 150)]))
        s.append(diode_up(x, 150, 380))
        s.append(text(x + 13, 252, name, size=10, anchor="start"))
        if x != 1210:
            s.append(dot(x, 380))

    # push button (manual override) on GPIO27
    s.append(line([(800, 660), (800, 720), (900, 720)]))
    s.append(line([(900, 720), (938, 706)]))
    s.append(dot(900, 720))
    s.append(text(919, 700, "SW2", size=10))
    s.append(text(919, 745, "manual", size=9, color="#52606d"))
    s.append(line([(940, 720), (980, 720)]))
    s.append(gnd(980, 720))

    notes = [
        "NOTES",
        "1. All grounds are the same node (common ground).",
        "2. R3 (10k) holds the gate LOW: fan stays OFF during boot/reset.",
        "3. D1/D2 are flyback diodes across each fan (cathode to +12V).",
        "4. Set LM2596 output to exactly 5.0V before connecting the ESP32.",
        "5. DHT22 pull-up R1 = 10k to 3.3V (do not power it from 5V).",
        "6. Fan current = 2 x fan rating; stay below MOSFET + adapter limits.",
        "7. F1 2A fuse and SW1 main switch are safety parts, do not omit.",
    ]
    s.append(f'<rect x="120" y="600" width="330" height="150" rx="8" fill="#f7fafc" stroke="#9aa5b1" stroke-width="1.2"/>')
    for i, n in enumerate(notes):
        s.append(text(134, 622 + i * 16, n, size=10, anchor="start",
                      weight="700" if i == 0 else "400",
                      color=INK if i == 0 else "#52606d"))
    s.append(text(650, 795, "Smart Shoe Dryer — Microcontroller & IoT course project", size=10, color="#9aa5b1"))
    return svg(W, H, "\n".join(s))

if __name__ == "__main__":
    for name, fn in [("block-diagram.svg", block_diagram), ("schematic-diagram.svg", schematic)]:
        p = os.path.join(OUT, name)
        with open(p, "w", encoding="utf-8") as f:
            f.write(fn())
        print("wrote", p, os.path.getsize(p), "bytes")