"""HOLLOW CREEK trailer v2: the edit. Segments (frame ranges of the capture), on-screen text, and the audio cue sheet. build.py reads this."""
FPS = 24
A = '/workspace/hc-trailer-v2/audio/'; M = '/workspace/hc-music/raw/'; S = A + 'sfx/'
def seg(id, src, start=0, n=24, **k): return dict(id=id, src=src, start=start, n=n, **k)
SEGS = [
 seg('dial', 'black', n=86),
 seg('road', 'road', 0, 144, fi=0.6, cx=0.5),
 seg('canopy', 'canopy', 30, 66, cx=0.35),
 seg('pumps', 'pumps', 0, 60, cx=0.5),
 seg('aisle', 'aisle', 0, 96, cx=0.55, fo=0.3),
 seg('cardB', 'black', n=53),
 seg('skipping', 'skipping', 28, 72, zoom=(1.0, 1.45)),
 seg('static', 'static', 28, 60, zoom=(1.0, 1.45)),
 seg('hitcher', 'hitcher', 28, 72, zoom=(1.0, 1.45)),
 seg('glass', 'glass', 28, 72, zoom=(1.0, 1.45), fo=0.4),
 seg('cardC', 'black', n=60),
 seg('mainwalk', 'mainwalk', 0, 168, fi=0.5, cx=0.5),
 seg('diner', 'diner', 0, 96, cx=0.5),
 seg('maindusk', 'maindusk', 0, 120, cx=0.5, fo=0.4),
 seg('cardD', 'black', n=40),
 seg('pilgrim', 'pilgrim', 0, 120, fi=0.4, cx=0.5, fo=0.4, zoom=(1.15, 2.3)),
 seg('cardE', 'black', n=24),
 seg('chill', 'chill', 0, 61, fi=0.5, cx=0.5, fo=0.6),
 seg('cardF', 'black', n=24),
 seg('lotfog', 'lotfog', 0, 120, fi=0.4, cx=0.55, fo=0.8),
 seg('title', 'black', n=200),
]
T0 = {}; _t = 0.0
for s in SEGS: T0[s['id']] = _t; _t += s['n'] / FPS
TOTAL = round(_t, 2)
def at(id, off=0.0): return round(T0[id] + off, 3)
def dur(id): return next(s['n'] for s in SEGS if s['id'] == id) / FPS
def tx(text, t0, t1, y='h*0.80', size=44, **k): return dict(text=text, t0=t0, t1=t1, y=y, size=size, **k)
TEXTS = [
 tx('WHCR 101.3', at('dial', 0.35), at('dial', 1.35), y='(h-text_h)/2', size=64, fi=0.1, fo=0.15),
 tx('WGHC 1170', at('dial', 1.5), at('dial', 2.5), y='(h-text_h)/2', size=64, fi=0.1, fo=0.15),
 tx('WSOL 96.9', at('dial', 2.65), at('dial', 3.55), y='(h-text_h)/2', size=64, fi=0.1, fo=0.2),
 tx('OCTOBER 2005.  HOLLOW CREEK, GEORGIA.', at('road', 0.9), at('road', 5.2), size=40, color='0xd8d2c4'),
 tx('THEY LOOK LIKE ANYBODY.', at('cardB', 0.1), at('cardB', 2.1), y='(h-text_h)/2', size=58, fo=0.4),
 tx('THE SKIPPING RECORD', at('skipping', 0.3), at('skipping', 2.9), size=42, color='0xd8d2c4'),
 tx('NIGHT 1', at('skipping', 0.3), at('skipping', 2.9), y='h*0.87', size=26, color='0x9a9486'),
 tx('THE STATIC MAN', at('static', 0.3), at('static', 2.4), size=42, color='0xd8d2c4'),
 tx('NIGHT 2', at('static', 0.3), at('static', 2.4), y='h*0.87', size=26, color='0x9a9486'),
 tx('THE DROWNED HITCHER', at('hitcher', 0.3), at('hitcher', 2.9), size=42, color='0xd8d2c4'),
 tx('NIGHT 3', at('hitcher', 0.3), at('hitcher', 2.9), y='h*0.87', size=26, color='0x9a9486'),
 tx('THE ONE IN THE GLASS', at('glass', 0.3), at('glass', 2.9), size=42, color='0xd8d2c4'),
 tx('NIGHT 5', at('glass', 0.3), at('glass', 2.9), y='h*0.87', size=26, color='0x9a9486'),
 tx('BY DAY, THE TOWN.', at('cardC', 0.1), at('cardC', 2.4), y='(h-text_h)/2', size=58, fo=0.4),
 tx('MAIN STREET, 11 AM', at('mainwalk', 0.8), at('mainwalk', 4.5), size=34, color='0xd8d2c4'),
 tx('SATURDAY', at('maindusk', 0.5), at('maindusk', 4.0), size=34, color='0xd8d2c4'),
 tx('AFTER SIX.', at('cardD', 0.1), at('cardD', 1.6), y='(h-text_h)/2', size=58, fo=0.3),
 tx('THE BAREFOOT PILGRIM', at('pilgrim', 0.8), at('pilgrim', 4.7), size=42, color='0xd8d2c4'),
 tx('SATURDAY, AFTER SIX', at('pilgrim', 0.8), at('pilgrim', 4.7), y='h*0.87', size=26, color='0x9a9486'),
 tx('AND THE WEEK ISN\'T OVER.', at('chill', 0.4), at('chill', 2.4), y='h*0.80', size=40, color='0xd8d2c4'),
 tx('HOLLOW CREEK', at('title', 0.6), at('title', 6.4), y='(h-text_h)/2-h*0.04', size=170, font='head', color='0xcfc6d8', fi=1.4, fo=0.3),
 tx('B O B B Y B A N G E R R', at('title', 2.6), at('title', 6.4), y='(h-text_h)/2+h*0.14', size=34, color='0x9a9486', fi=1.0, fo=0.3),
]
VOLINE = ['vo_v1', 'vo_v2', 'vo_v3', 'vo_v4', 'vo_v5', 'vo_v6']
def au(bus, file, t, db=0, **k): return dict(bus=bus, file=file, t=t, db=db, **k)
AUDIO = [
 # radio dial intro: the three real stations, AM-filtered
 au('sfx', M + 'radio_whcr.mp3', at('dial', 0.3), -4, ss=12, dur=1.2, fx='highpass=f=300,lowpass=f=3200'),
 au('sfx', M + 'radio_wghc.mp3', at('dial', 1.45), -4, ss=14, dur=1.2, fx='highpass=f=300,lowpass=f=3200'),
 au('sfx', M + 'radio_wsol.mp3', at('dial', 2.6), -4, ss=16, dur=1.0, fx='highpass=f=300,lowpass=f=3200', fo=0.1),
 au('sfx', S + 'sfx-radio.mp3', at('dial', 0.0), -10, dur=0.5),
 au('sfx', S + 'sfx-radio.mp3', at('dial', 1.3), -10, dur=0.3),
 au('sfx', S + 'sfx-radio.mp3', at('dial', 2.45), -10, dur=0.3),
 # music
 au('music', M + 'night_counter.mp3', at('road', 0.0), -9, ss=0, dur=at('cardC', 0.0) - at('road', 0.0) + 1.2, fi=2.5, fo=1.5),
 au('music', M + 'night_tense.mp3', at('cardB', 0.0), -10, ss=0, dur=at('cardC', 0.0) - at('cardB', 0.0) + 1.0, fi=2.0, fo=0.9),
 au('music', M + 'town_day.mp3', at('cardC', 0.3), -8, ss=0, dur=at('cardD', 0.0) - at('cardC', 0.3) + 0.8, fi=1.0, fo=1.2),
 au('music', M + 'night_tense.mp3', at('cardD', 0.0), -8, ss=20, dur=at('cardF', 0.0) - at('cardD', 0.0) + 0.5, fi=1.0, fo=0.8),
 au('music', M + 'ending.mp3', at('cardF', 0.0), -7, ss=0, dur=at('title', 0.0) - at('cardF', 0.0) + 1.5, fi=0.6, fo=1.2),
 au('music', M + 'title.mp3', at('title', 0.2), -6, ss=0, dur=dur('title') + 0.0, fi=0.8, fo=2.8),
 # voice (Kelli LaShae, ElevenLabs), crisp and up front
 au('vo', A + 'vo_v1.mp3', at('road', 0.8), 4),
 au('vo', A + 'vo_v2.mp3', at('canopy', 0.0), 4),
 au('vo', A + 'vo_v3.mp3', at('cardB', 0.3), 4),
 au('vo', A + 'vo_v4.mp3', at('mainwalk', 0.5), 4),
 au('vo', A + 'vo_v5.mp3', at('pilgrim', 0.3), 4),
 au('vo', A + 'vo_v6.mp3', at('lotfog', 0.2), 4),
 # sound design
 au('sfx', S + 'sfx-riser.mp3', at('cardB', 0.0) - 0.0, -9, ss=5, dur=3.0),
 au('sfx', S + 'sfx-hit.mp3', at('skipping', 0.7), -3),
 au('sfx', S + 'sfx-hit.mp3', at('static', 0.7), -3),
 au('sfx', S + 'sfx-hit.mp3', at('hitcher', 0.7), -3),
 au('sfx', S + 'sfx-braam.mp3', at('glass', 0.6), -4),
 au('sfx', S + 'sfx-pumpbell.mp3', at('pumps', 0.3), -9),
 au('sfx', S + 'sfx-whoosh.mp3', at('cardC', 0.0), -10),
 au('sfx', S + 'sfx-crickets.mp3', at('pilgrim', 0.0), -14, dur=dur('pilgrim') + 1, fi=1.0, fo=1.0),
 au('sfx', S + 'sfx-heartbeat.mp3', at('chill', 0.0), -10, dur=dur('chill') + 0.5, fi=0.5, fo=0.5),
 au('sfx', S + 'sfx-braam.mp3', at('title', 0.5), -5),
]

