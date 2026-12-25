#!/usr/bin/env python3
"""Smart Shoe Dryer - pictorial wiring diagram + conceptual cabinet design."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_diagrams import (INK, ACC, BG, FILL, esc, text, box, line, arrow, dot,
                           gnd, fan, svg)

OUT = os.path.dirname(os.path.abspath(__file__))
RED = "#c62828"      # +12V
BLK = "#212121"      # GND
ORA = "#ef6c00"      # +5V
YEL = "#f9a825"      # signal
GRN = "#1b5e20"      # PCB

def pcb(x, y, w, h, rx=6, fill=GRN):
    return (f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" '
            f'stroke="#0d3b12" stroke-width="1.6"/>')

def pad(x, y, r=4, fill="#e0c068"):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="#8d6e00" stroke-width="0.8"/>'

def screw(x, y, r=7):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#b0bec5" stroke="{INK}" stroke-width="1.4"/>'
            f'<line x1="{x - 4}" y1="{y}" x2="{x + 4}" y2="{y}" stroke="{INK}" stroke-width="1.4"/>')

def label(x, y, s, size=10, anchor="middle", color=INK, weight="400"):
    return text(x, y, s, size=size, anchor=anchor, color=color, weight=weight)

def legend(x, y):
    items = [(RED, "+12V"), (ORA, "+5V"), (BLK, "GND"), (YEL, "signal")]
    out = [f'<rect x="{x}" y="{y}" width="150" height="{26 + 20 * len(items)}" rx="8" '
           f'fill="#f7fafc" stroke="#9aa5b1" stroke-width="1.2"/>',
           label(x + 12, y + 20, "WIRE COLOUR", size=9, anchor="start", weight="700")]
    for i, (c, name) in enumerate(items):
        yy = y + 40 + i * 20
        out.append(line([(x + 12, yy), (x + 40, yy)], color=c, w=3))
        out.append(label(x + 48, yy + 4, name, size=9, anchor="start", color="#52606d"))
    return "\n".join(out)

# ------------------------------------------------------------- PICTORIAL
def pictorial():
    s = []
    W, H = 1240, 900
    s.append(text(620, 34, "SMART SHOE DRYER — PICTORIAL WIRING DIAGRAM", size=19, weight="700"))
    s.append(text(620, 56, "Physical wiring layout · wire colours follow the legend · the 12V fan side is switched by the MOSFET module",
                  size=12, color="#52606d"))

    BUS = 140
    # ---- 12V supply chain
    s.append(f'<rect x="50" y="110" width="160" height="95" rx="10" fill="#eceff1" stroke="{INK}" stroke-width="1.8"/>')
    s.append(label(130, 150, "ADAPTOR", size=12, weight="700"))
    s.append(label(130, 168, "12V / 2A", size=10, color="#52606d"))
    s.append(f'<rect x="20" y="140" width="30" height="30" rx="4" fill="#546e7a" stroke="{INK}" stroke-width="1.2"/>')
    s.append(line([(50, 155), (30, 155)], w=3, color=BLK))

    s.append(f'<rect x="250" y="110" width="160" height="95" rx="10" fill="#eceff1" stroke="{INK}" stroke-width="1.8"/>')
    s.append(label(330, 145, "SAKLAR + FUSE", size=11, weight="700"))
    s.append(label(330, 163, "2A (safety)", size=10, color="#52606d"))
    s.append(screw(330, 182))

    s.append(line([(210, 140), (250, 140)], color=RED, w=3.2))
    s.append(line([(410, 140), (1180, 140)], color=RED, w=3.2))
    s.append(label(500, 130, "+12V bus", size=10, anchor="start", color=RED, weight="700"))
    for x in (880, 980, 1150):
        s.append(dot(x, BUS, r=4))

    # ---- fans
    for cx, name in [(980, "FAN 1"), (1150, "FAN 2")]:
        s.append(f'<rect x="{cx - 72}" y="{200}" width="144" height="144" rx="12" fill="#37474f" stroke="{INK}" stroke-width="1.6"/>')
        s.append(fan(cx, 272, 52))
        s.append(label(cx, 362, name + "  12V DC", size=10, color="#52606d"))
        s.append(line([(cx, BUS), (cx, 200)], color=RED, w=3.2))
        s.append(line([(cx, 344), (cx, 560)], color=BLK, w=3.2))

    # ---- LM2596
    s.append(pcb(250, 260, 170, 105))
    s.append(label(335, 300, "LM2596", size=12, weight="700", color="#ffffff"))
    s.append(label(335, 318, "OUT = 5.0V", size=10, color="#c8e6c9"))
    s.append(f'<circle cx="300" cy="345" r="8" fill="#0d3b12" stroke="#e0c068" stroke-width="1.4"/>')
    s.append(label(300, 348, "-", size=11, color="#e0c068"))
    s.append(line([(330, BUS), (330, 260)], color=RED, w=3.2))
    s.append(label(340, 250, "IN+", size=9, anchor="start", color="#52606d"))
    s.append(line([(420, 300), (455, 300), (455, 330)], color=ORA, w=3.2))
    s.append(label(430, 290, "5V", size=9, anchor="start", color=ORA, weight="700"))

    # ---- ESP32 board
    s.append(pcb(470, 330, 380, 150, fill="#1f3b57"))
    s.append(label(660, 380, "ESP32 DevKit V1", size=13, weight="700", color="#ffffff"))
    s.append(label(660, 398, "USB port on the left, antenna on the right", size=9, color="#b0bec5"))
    s.append(f'<rect x="480" y="410" width="34" height="26" rx="3" fill="#90a4ae" stroke="{INK}" stroke-width="1.2"/>')
    for i in range(6):
        s.append(line([(880 + i * 6, 350), (880 + i * 6, 380)], color="#cfd8dc", w=2))
    for x, n in [(520, "VIN"), (600, "3V3")]:
        s.append(pad(x, 330))
        s.append(label(x, 322, n, size=9, color="#37474f"))
    for x, n in [(620, "G4"), (700, "GND"), (780, "G26"), (830, "G27")]:
        s.append(pad(x, 480))
        s.append(label(x, 496, n, size=9, color="#37474f"))
    s.append(line([(455, 330), (520, 330)], color=ORA, w=3.2))

    # ---- DHT22 module
    s.append(f'<rect x="330" y="560" width="140" height="92" rx="8" fill="#eceff1" stroke="{INK}" stroke-width="1.6"/>')
    for i in range(4):
        s.append(line([(345, 580 + i * 12), (455, 580 + i * 12)], color="#b0bec5", w=2))
    s.append(label(400, 646, "DHT22", size=11, weight="700"))
    s.append(line([(470, 580), (600, 580), (600, 480)], color=ORA, w=2.6))
    s.append(line([(470, 606), (620, 606), (620, 480)], color=YEL, w=2.6))
    s.append(line([(470, 632), (700, 632), (700, 480)], color=BLK, w=2.6))
    s.append(label(520, 574, "VCC", size=8, color=ORA))
    s.append(label(545, 600, "DATA", size=8, color="#8d6e00"))
    s.append(label(545, 626, "GND", size=8, color="#52606d"))

    # ---- MOSFET module (V+ / V- on top, SIG / GND on the left)
    s.append(pcb(1020, 620, 180, 120, fill="#283593"))
    s.append(label(1110, 664, "MOSFET MODULE", size=11, weight="700", color="#ffffff"))
    s.append(label(1110, 680, "logic level", size=9, color="#c5cae9"))
    s.append(screw(1040, 632)); s.append(label(1040, 616, "V+ (12V)", size=9, color=RED, weight="700"))
    s.append(screw(1150, 632)); s.append(label(1150, 616, "V- (fan -)", size=9, color="#52606d", weight="700"))
    s.append(pad(1022, 710, 5)); s.append(label(1035, 714, "SIG", size=8, anchor="start", color="#ffffff"))
    s.append(pad(1022, 730, 5)); s.append(label(1035, 734, "GND", size=8, anchor="start", color="#ffffff"))

    # 12V feed to the module (its own corridor, left of both fans)
    s.append(line([(880, BUS), (880, 632), (1040, 632)], color=RED, w=3.2))
    # fan negatives join and go to V-
    s.append(line([(980, 560), (1150, 560)], color=BLK, w=3.2))
    s.append(dot(1150, 560, r=4))
    s.append(line([(1150, 560), (1150, 632)], color=BLK, w=3.2))
    # gate signal from GPIO26
    s.append(line([(780, 480), (780, 710), (1022, 710)], color=YEL, w=2.6))
    s.append(label(796, 702, "GPIO26 → SIG", size=9, anchor="start", color="#8d6e00"))
    # module ground
    s.append(line([(1022, 730), (960, 730)], color=BLK, w=2.6))
    s.append(gnd(960, 730))
    # ESP32 ground reference
    s.append(line([(740, 480), (740, 520)], color=BLK, w=2.6))
    s.append(gnd(740, 520))

    s.append(legend(50, 600))
    notes = ["1. ESP32 5V comes from the LM2596 (set it to 5.0V before wiring).",
             "2. Fan negatives go to the MOSFET module V- (drain).",
             "3. All GND points must be tied together (common ground).",
             "4. Keep the 12V wires away from the DHT22 data wire.",
             "5. SW2 (manual button, GPIO27 to GND) is not drawn - see the schematic."]
    s.append(f'<rect x="50" y="730" width="900" height="110" rx="8" fill="#f7fafc" stroke="#9aa5b1" stroke-width="1.2"/>')
    s.append(label(66, 754, "NOTES", size=10, anchor="start", weight="700"))
    for i, n in enumerate(notes):
        s.append(label(66, 772 + i * 16, n, size=9, anchor="start", color="#52606d"))
    return svg(W, H, "\n".join(s))

# ------------------------------------------------------------- CONCEPTUAL
def shoe(cx, cy, flip=False):
    k = -1 if flip else 1
    return (f'<g transform="translate({cx},{cy}) scale({k},1)">'
            f'<path d="M-52,0 q0,-26 22,-30 l34,0 q12,2 20,16 l10,14 z" fill="#5d4037" stroke="{INK}" stroke-width="1.6"/>'
            f'<rect x="-52" y="0" width="96" height="12" rx="5" fill="#37474f" stroke="{INK}" stroke-width="1.4"/>'
            f'<path d="M-40,-14 q14,-10 30,-8" fill="none" stroke="#8d6e63" stroke-width="1.4"/>'
            f'</g>')

def conceptual():
    s = []
    W, H = 1100, 780
    s.append(text(550, 34, "SMART SHOE DRYER — CONCEPTUAL DESIGN", size=19, weight="700"))
    s.append(text(550, 56, "Simple wooden cabinet, two 12V fans on the top panel, shoes placed inside, no ducting",
                  size=12, color="#52606d"))

    # cabinet
    s.append(f'<rect x="230" y="110" width="470" height="480" rx="6" fill="#e8d5b7" stroke="#6d4c41" stroke-width="6"/>')
    s.append(f'<rect x="252" y="132" width="426" height="436" rx="4" fill="#faf6ef" stroke="#a1887f" stroke-width="2"/>')
    # ceiling with fans
    s.append(f'<rect x="252" y="132" width="426" height="120" fill="#e0d3c0" stroke="#a1887f" stroke-width="2"/>')
    s.append(text(465, 150, "TOP PANEL (inside view)", size=9, color="#6d4c41"))
    for cx, name in [(370, "FAN 1"), (560, "FAN 2")]:
        s.append(fan(cx, 205, 46))
        s.append(text(cx, 268, name, size=9, color="#6d4c41"))
        # exhaust arrows above the fan
        for dx in (-18, 0, 18):
            s.append(arrow([(cx + dx, 148), (cx + dx, 118)], color="#0288d1", w=1.6, dash="5 4"))

    # shoes on the floor
    s.append(f'<rect x="252" y="520" width="426" height="48" fill="#e0d3c0" stroke="#a1887f" stroke-width="2"/>')
    s.append(shoe(390, 508))
    s.append(shoe(520, 508, flip=True))
    s.append(text(465, 556, "shoes rest directly on the cabinet floor", size=9, color="#6d4c41"))

    # sensor on the back wall
    s.append(f'<rect x="600" y="330" width="56" height="76" rx="6" fill="#eceff1" stroke="{INK}" stroke-width="1.6"/>')
    for i in range(4):
        s.append(line([(610, 344 + i * 12), (646, 344 + i * 12)], color="#b0bec5", w=2))
    s.append(text(628, 424, "DHT22", size=9, color="#52606d"))
    s.append(line([(628, 406), (628, 470), (700, 470)], color=YEL, w=1.8, dash="4 3"))

    # controller box outside the cabinet
    s.append(f'<rect x="740" y="250" width="180" height="190" rx="8" fill="#eceff1" stroke="{INK}" stroke-width="2"/>')
    s.append(text(830, 276, "CONTROLLER BOX", size=11, weight="700"))
    s.append(text(830, 294, "(rear / side of cabinet)", size=9, color="#52606d"))
    for i, item in enumerate(["ESP32 DevKit V1", "LM2596 (12V→5V)", "MOSFET module", "fuse + switch"]):
        s.append(text(830, 322 + i * 20, "• " + item, size=9, color="#37474f"))
    s.append(line([(740, 340), (700, 340)], color=YEL, w=1.8, dash="4 3"))
    s.append(text(716, 332, "sensor", size=8, color="#8d6e00"))
    s.append(line([(740, 380), (700, 380)], color=RED, w=2.4))
    s.append(text(712, 372, "12V fan", size=8, color=RED))

    # power inlet
    s.append(f'<rect x="380" y="590" width="60" height="26" rx="4" fill="#546e7a" stroke="{INK}" stroke-width="1.4"/>')
    s.append(text(410, 607, "12V IN", size=8, color="#ffffff"))
    s.append(text(410, 634, "DC jack + main switch + fuse", size=9, color="#52606d"))

    # airflow annotation
    s.append(text(465, 96, "warm/moist air is pushed out through the top fans", size=9, color="#0288d1"))
    s.append(arrow([(880, 470), (880, 510), (770, 510)], color="#0288d1", w=1.6, dash="5 4"))
    s.append(text(886, 470, "air circulation", size=9, anchor="start", color="#0288d1"))

    # dimension placeholders
    s.append(line([(200, 110), (200, 590)], color="#9aa5b1", w=1.2, dash="5 4"))
    s.append(arrow([(200, 590), (200, 110)], color="#9aa5b1", w=1.2, dash="5 4"))
    s.append(text(190, 350, "H (TBD)", size=9, anchor="end", color="#52606d"))
    s.append(line([(230, 620), (700, 620)], color="#9aa5b1", w=1.2, dash="5 4"))
    s.append(text(465, 640, "W (TBD)", size=9, color="#52606d"))

    # top view inset
    s.append(f'<rect x="740" y="480" width="300" height="170" rx="8" fill="#faf6ef" stroke="#a1887f" stroke-width="2"/>')
    s.append(text(890, 502, "TOP VIEW — fan layout", size=10, weight="700"))
    s.append(f'<rect x="770" y="516" width="240" height="110" fill="none" stroke="#6d4c41" stroke-width="2"/>')
    for cx in (830, 950):
        s.append(f'<circle cx="{cx}" cy="571" r="34" fill="none" stroke="{INK}" stroke-width="1.6"/>')
        for k in range(4):
            import math
            a = math.radians(k * 90 + 20)
            s.append(line([(cx, 571), (cx + 26 * math.cos(a), 571 + 26 * math.sin(a))], w=1.4))
    s.append(text(890, 646, "two fans side by side, air blows upward", size=8, color="#6d4c41"))

    s.append(text(550, 700, "Note: dimensions and final material are not fixed yet — placeholders H / W above.",
                  size=9, color="#9aa5b1"))
    return svg(W, H, "\n".join(s))

if __name__ == "__main__":
    for name, fn in [("pictorial-diagram.svg", pictorial), ("conceptual-design.svg", conceptual)]:
        p = os.path.join(OUT, name)
        with open(p, "w", encoding="utf-8") as f:
            f.write(fn())
        print("wrote", p, os.path.getsize(p), "bytes")
