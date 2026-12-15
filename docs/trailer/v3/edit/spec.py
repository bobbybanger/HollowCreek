"""HOLLOW CREEK trailer v3: the edit. Segments, on-screen text and the audio cue sheet. build.py reads this."""
import os
FPS = 24
V2 = '/workspace/hc-trailer-v2/frames/'; V3 = '/workspace/hc-trailer-v3/frames/'
A3 = '/workspace/hc-trailer-v3/audio3/'; VO = A3 + 'vo/'; S = '/workspace/hc-trailer-v2/audio/sfx/'
def cnt(src): d = (V3 + src[3:]) if src.startswith('v3:') else (V2 + src[3:]); return len(os.listdir(d)) if os.path.isdir(d) else 0
def seg(id, src, start=0, n=24, **k):
    if src != 'black':
        have = cnt(src); n = max(6, min(n, have - start)) if have else n
    return dict(id=id, src=src, start=start, n=n, **k)
SEGS = [
 seg('dial', 'black', n=96),
 seg('road', 'v2:road', 0, 144, fi=0.6, cx=0.5, cy=0.5),
 seg('mainwalk', 'v2:mainwalk', 0, 168, cx=0.5, cy=0.45, zoom=(1.0, 1.12)),
 seg('diner', 'v2:diner', 0, 96, cx=0.5, cy=0.5),
 seg('maindusk', 'v2:maindusk', 0, 120, cx=0.5, cy=0.5, zoom=(1.0, 1.1)),
 seg('lotfog', 'v2:lotfog', 0, 120, cx=0.55, cy=0.5, fo=0.5),
 seg('cardA', 'black', n=36),
 seg('canopy', 'v2:canopy', 30, 66, cx=0.35, cy=0.5),
 seg('pumps', 'v2:pumps', 0, 60, cx=0.5, cy=0.5),
 seg('pilgrim', 'v2:pilgrim', 0, 120, fi=0.3, cx=0.5, cy=0.5, zoom=(1.1, 1.9), fo=0.2),
 seg('skipping', 'v2:skipping', 28, 72, zoom=(1.0, 1.45), shake=6),
 seg('static', 'v2:static', 28, 72, zoom=(1.0, 1.45), shake=6),
 seg('hitcher', 'v2:hitcher', 28, 72, zoom=(1.0, 1.45), shake=6),
 seg('glass', 'v2:glass', 28, 72, zoom=(1.0, 1.45), shake=8),
 seg('aisle', 'v2:aisle', 0, 96, cx=0.55, cy=0.5, fo=0.3),
 seg('cop', 'v3:cop', 0, 132, cx=0.5, cy=0.0, fi=0.2),
 seg('cooler', 'v2:cooler', 0, 72, cx=0.5, cy=0.5),
 seg('hide', 'v3:hide', 0, 150, cx=0.5, cy=0.0),
 seg('boombox', 'v2:boombox', 0, 96, cx=0.5, cy=0.5, fo=0.2),
 seg('decide', 'v3:decide', 0, 132, cx=0.5, cy=0.0, shake=3),
 seg('camcheck', 'v3:camcheck', 0, 120, cx=0.5, cy=0.0, shake=3),
 seg('ch1', 'v3:blackout', 0, 60, cy=0.0, mb=1, shake=7, flick=1),
 seg('ch2', 'v3:flicker', 0, 48, cy=0.0, mb=1, shake=5, flick=1),
 seg('ch3', 'v3:escape', 0, 48, cy=0.0, mb=1, shake=9),
 seg('ch4', 'v3:blackout', 100, 48, cy=0.0, mb=1, shake=9, flick=1),
 seg('ch5', 'v3:escape', 110, 36, cy=0.0, mb=1, shake=10),
 seg('ch6', 'v3:flicker', 50, 36, cy=0.0, mb=1, shake=8, flick=1),
 seg('ch7', 'v3:escape', 170, 24, cy=0.0, mb=1, shake=12),
 seg('drop', 'black', n=48),
 seg('crowd', 'v3:crowd', 0, 144, cy=0.0, fi=0.1, fo=0.8),
 seg('title', 'black', n=200),
 seg('gap', 'black', n=24),
 seg('sting', 'v2:static', 66, 8, zoom=(1.5, 1.7), shake=14, flick=1),
 seg('end', 'black', n=30),
]
T0 = {}; _t = 0.0
for s in SEGS: T0[s['id']] = _t; _t += s['n'] / FPS
TOTAL = round(_t, 2)
def at(id, off=0.0): return round(T0[id] + off, 3)
def dur(id): return next(s['n'] for s in SEGS if s['id'] == id) / FPS
def tx(text, t0, t1, y='h*0.80', size=44, **k): return dict(text=text, t0=t0, t1=t1, y=y, size=size, **k)
G = '0xd8d2c4'; G2 = '0x9a9486'
TEXTS = [
 tx('WSOL 96.9', at('dial', 1.4), at('dial', 3.0), y='(h-text_h)/2', size=64, fi=0.1, fo=0.2),
 tx('OCTOBER 2005.  HOLLOW CREEK, GEORGIA.', at('road', 0.9), at('road', 5.4), size=40, color=G),
 tx('MAIN STREET, 11 AM', at('mainwalk', 0.8), at('mainwalk', 4.5), size=34, color=G),
 tx('THE HOLLOW KEEPS COUNT.', at('cardA', 0.1), at('cardA', 1.4), y='(h-text_h)/2', size=58, fo=0.3),
 tx('THE BAREFOOT PILGRIM', at('pilgrim', 0.8), at('pilgrim', 4.6), size=42, color=G),
 tx('THE SKIPPING RECORD', at('skipping', 0.3), at('skipping', 2.9), size=42, color=G),
 tx('THE STATIC MAN', at('static', 0.3), at('static', 2.8), size=42, color=G),
 tx('THE DROWNED HITCHER', at('hitcher', 0.3), at('hitcher', 2.8), size=42, color=G),
 tx('THE ONE IN THE GLASS', at('glass', 0.3), at('glass', 2.8), size=42, color=G),
 tx('NIGHT SHIFT. 10 PM TO DAWN.', at('hide', 0.4), at('hide', 3.8), size=34, color=G),
 tx('EVERYBODY STAYS.', at('crowd', 1.0), at('crowd', 5.2), y='h*0.82', size=44, color=G, fi=0.8, fo=0.5),
 tx('HOLLOW CREEK', at('title', 0.6), at('title', 7.4), y='(h-text_h)/2-h*0.04', size=170, font='head', color='0xcfc6d8', fi=1.4, fo=0.4),
 tx('B O B B Y B A N G E R R', at('title', 2.6), at('title', 7.4), y='(h-text_h)/2+h*0.14', size=34, color=G2, fi=1.0, fo=0.4),
]
def au(bus, file, t, db=0, **k): return dict(bus=bus, file=file, t=t, db=db, **k)
RADIO = 'highpass=f=300,lowpass=f=3400'
AUDIO = [
 # the town song, bright and diegetic (radio at first), then warped by build.py (theme_bright.wav / theme_warp.wav / theme_sting.wav)
 au('music', 'THEME_BRIGHT', 1.6, -9, fx=RADIO + ',aecho=0.8:0.6:45:0.2'),
 au('music', 'THEME_WARP', at('maindusk', 2.6), -8),
 au('music', 'THEME_STING', at('crowd', 0.2), -6),
 au('sfx', S + 'sfx-radio.mp3', at('dial', 0.0), -10, dur=0.5), au('sfx', S + 'sfx-radio.mp3', at('dial', 1.2), -10, dur=0.3),
 # the dread score
 au('music', A3 + 'music_0.mp3', at('lotfog', 1.5), -7, ss=0, dur=at('drop', 0.0) - at('lotfog', 1.5) + 0.05, fi=5.0, fo=0.05),
 au('music', A3 + 'music_0.mp3', at('title', 0.0), -11, ss=78, dur=dur('title') + 2.0, fi=0.3, fo=3.0),
 # voice: Kelli LaShae (Miss Bernie), J. Ballen (the elder), Blaire Rose (the caller, phone filtered)
 au('vo', VO + 'a1_1.wav', at('mainwalk', 0.5), 2),
 au('vo', VO + 'b2_0.wav', at('maindusk', 0.2), 2),
 au('vo', VO + 'a4_1.wav', at('canopy', 0.2), 2),
 au('vo', VO + 'a5_0.wav', at('pilgrim', 0.3), 2),
 au('vo', VO + 'b6_0.wav', at('glass', 0.4), 2),
 au('vo', VO + 'a7_0.wav', at('cop', 0.2), 2),
 au('vo', VO + 'a8_0.wav', at('hide', 0.4), 2),
 au('vo', VO + 'b10_0.wav', at('decide', 0.2), 2),
 au('vo', VO + 'a11_0.wav', at('camcheck', 0.2), 2),
 au('vo', VO + 'a12_1.wav', at('title', 0.9), 2),
 # sound design
 au('sfx', S + 'sfx-riser.mp3', at('hide', 0.0), -9, ss=2, dur=5.0),
 au('sfx', S + 'sfx-heartbeat.mp3', at('hide', 0.0), -9, dur=dur('hide') + dur('boombox') + dur('decide') + dur('camcheck'), loop=1, fi=1.0),
 au('sfx', S + 'sfx-hit.mp3', at('skipping', 0.7), -3), au('sfx', S + 'sfx-hit.mp3', at('static', 0.7), -3), au('sfx', S + 'sfx-hit.mp3', at('hitcher', 0.7), -3),
 au('sfx', S + 'sfx-braam.mp3', at('glass', 0.6), -4),
 au('sfx', S + 'sfx-whoosh.mp3', at('cop', 0.0), -12),
 au('sfx', S + 'sfx-pumpbell.mp3', at('pumps', 0.3), -9),
 au('sfx', S + 'sfx-hit.mp3', at('decide', 4.0), -1), au('sfx', S + 'sfx-braam.mp3', at('decide', 4.0), -5),
 au('sfx', S + 'sfx-hit.mp3', at('camcheck', 3.6), -1), au('sfx', S + 'sfx-braam.mp3', at('camcheck', 3.6), -5),
 au('sfx', S + 'sfx-riser.mp3', at('ch1', 0.0) - 1.5, -6, ss=0, dur=3.0),
] + [au('sfx', S + 'sfx-hit.mp3', at(c, 0.0), -2) for c in ('ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7')] + [
 au('sfx', S + 'sfx-braam.mp3', at('crowd', 0.0), -3),
 au('sfx', S + 'sfx-braam.mp3', at('title', 0.4), -6),
 au('sfx', S + 'sfx-hit.mp3', at('sting', 0.0), 0),
 au('sfx', S + 'sfx-braam.mp3', at('sting', 0.0), -4),
]
