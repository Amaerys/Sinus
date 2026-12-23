#!/usr/bin/env python3
"""Draws Sinus's icons. Since 15/12/2026 the logo is the owner's pick from the logo rounds (E2, natural roll):
a roll of ECG paper, the strip feeding out to the right and an orange stylus inking one beat, on a paper-pink tile.
Writes static/icons/icon.svg, maskable.svg and the PNGs (128, 192, 256, 512, maskable-512, apple-touch-180, favicon-32)
by rendering the SVG in Playwright's Chromium. Run: python3 tools/icons.py"""
import os
from playwright.sync_api import sync_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','static','icons')
INK,PAPER,GRID,TILE,PEN,NIB,CORE='#1d1416','#ffe3d8','#e8705a','#fff3ee','#ff7a1a','#ec3b26','#c99a6b'

def mark(detail):
    """the mark in a 100-unit box; detail 2 = full (grid, roll layers), 1 = medium, 0 = favicon"""
    sw=[7,5,4][detail]
    g=('' if detail==0 else
       f'<path d="M26 59H92M26 70H92M37 48V82M48 48V82M59 48V82M70 48V82M81 48V82" stroke="{GRID}" stroke-width="{[0,1.6,1][detail]}" fill="none" opacity=".8"/>')
    beat='M30 70H40L44 73L49 51L55 78L59 70H64' if detail else 'M30 72H42L49 52L56 78L62 70'
    layers=('' if detail==0 else
       f'<ellipse cx="23" cy="65" rx="8.8" ry="13.6" fill="none" stroke="{GRID}" stroke-width="{[0,2,1.4][detail]}"/>'
       +(f'<ellipse cx="23" cy="65" rx="11" ry="16.8" fill="none" stroke="{GRID}" stroke-width="1"/>' if detail==2 else ''))
    return (f'<rect x="26" y="48" width="66" height="34" fill="{PAPER}" stroke="{INK}" stroke-width="{sw}"/>{g}'
      f'<path d="{beat}" fill="none" stroke="{INK}" stroke-width="{sw+1}" stroke-linecap="round" stroke-linejoin="round"/>'
      f'<path d="M86 12L64 66" stroke="{INK}" stroke-width="{sw*2}" stroke-linecap="round"/>'
      f'<path d="M86 12L64 66" stroke="{PEN}" stroke-width="{sw}" stroke-linecap="round"/>'
      +(f'<circle cx="63.4" cy="68.6" r="3.6" fill="{NIB}" stroke="{INK}" stroke-width="1.8"/>' if detail else '')+
      f'<ellipse cx="23" cy="65" rx="13" ry="20" fill="{PAPER}" stroke="{INK}" stroke-width="{sw}"/>{layers}'
      f'<ellipse cx="23" cy="65" rx="4.8" ry="7.4" fill="{CORE}" stroke="{INK}" stroke-width="{max(2,sw-2)}"/>'
      +(f'<ellipse cx="23" cy="65" rx="2.2" ry="3.4" fill="{INK}"/>' if detail else ''))

def svg(rx,scale=1.0,detail=2):
    """a 512 tile; the 100-unit mark scaled into it (scale 1 = fills the tile with a small margin)"""
    s=5.12*0.9*scale;off=(512-100*s)/2
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
      f'<rect width="512" height="512" rx="{rx}" fill="{TILE}"/>'
      f'<g transform="translate({off-2:.2f} {off-1:.2f}) scale({s:.4f})">{mark(detail)}</g></svg>\n')
ANY=svg(112)                 # rounded tile
FULL=svg(0)                  # square tile for iOS, which rounds it itself
MASK=svg(0,0.78)             # everything inside the 80 % safe circle
MED=svg(104,1.04,1)          # 128 px: no fine roll layers
SMALL=svg(96,1.1,0)          # favicon: bold, no grid
open(os.path.join(D,'icon.svg'),'w').write(ANY);open(os.path.join(D,'maskable.svg'),'w').write(MASK)
jobs=[('icon-128.png',128,MED),('icon-192.png',192,ANY),('icon-256.png',256,ANY),('icon-512.png',512,ANY),
      ('maskable-512.png',512,MASK),('apple-touch-180.png',180,FULL),('favicon-32.png',32,SMALL)]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    for name,size,s in jobs:
        pg.set_viewport_size({'width':size,'height':size})
        pg.set_content('<html><body style="margin:0;background:transparent">'+s.replace('<svg ','<svg width="%d" height="%d" '%(size,size),1)+'</body></html>')
        pg.screenshot(path=os.path.join(D,name),omit_background=True)
    b.close()
from PIL import Image  # 256-colour PNGs (a tenth of the size; the precache stays small)
for name,_,_ in jobs:
    f=os.path.join(D,name);Image.open(f).convert('RGBA').quantize(colors=256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.FLOYDSTEINBERG).save(f,optimize=True)
print('icons written')
