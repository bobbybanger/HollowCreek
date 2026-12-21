#!/usr/bin/env python3
"""HOLLOW CREEK trailer v4: edit + mix. Writes 1920x1080 16:9 and 1080x1920 9:16 MP4s (24 fps). Tool only; nothing here touches the game.
Usage: python3 build.py [land|vert|both|audio]"""
import subprocess, sys, os, json
from concurrent.futures import ThreadPoolExecutor
ROOT = '/workspace/hc-trailer-v4'; SH = ROOT + '/shots/'; WK = ROOT + '/work/'; VO = ROOT + '/vo/'
MUS = '/workspace/hc-music/'; SFX = '/workspace/hc-trailer-v3/audio/sfx/'; GA = '/workspace/hc-world-opt/assets/audio/'
FPS = 24
FONT_H = '/workspace/hollow-creek/trailer/fonts/Rye-Regular.ttf'; FONT_T = '/workspace/hollow-creek/trailer/fonts/SpecialElite-Regular.ttf'
os.makedirs(WK, exist_ok=True)

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(' '.join(cmd)[:400]); print(r.stderr[-2000:]); sys.exit(1)
    return r
def dur(p): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True).stdout)
def nframes(d): return len([f for f in os.listdir(SH + d) if f.endswith('.jpg')]) if os.path.isdir(SH + d) else 0

# ---------------- timeline from the VO ----------------
VOD = [dur(VO + f) for f in ['vo_01_bernie.trim.wav', 'vo_02_bernie.trim.wav', 'vo_03_boone.trim.wav', 'vo_04_dess.trim.wav', 'vo_05_bernie.trim.wav', 'vo_06_bernie.trim.wav', 'vo_07_bernie.trim.wav', 'vo_08_bernie.trim.wav']]
LEAD, GAP, TAIL = 0.3, 0.2, 1.5
VT = []; t = LEAD
for d in VOD: VT.append(t); t += d + GAP
VO_END = [VT[i] + VOD[i] for i in range(8)]
TOTAL = round((VO_END[7] + TAIL) * FPS) / FPS
TF = int(round(TOTAL * FPS))

# scenes: (name, start, [(shot dir, weight, opts)])  -- start times follow the locked scene list, nudged onto VO line boundaries
PLAN = [0, 16, 30, 42, 54, 66, 78, 92, 106, 122, 134, 146, 156, 168]   # locked scene list boundaries (s)
B = [x * TOTAL / 168.0 for x in PLAN]
SCENES = [
 ('01_station_arrival', [('01a_canopy', 4.6, {'fi': 1.2}), ('01b_haint', 2.6, {}), ('01c_door', 2.8, {}), ('01d_plate', 3.0, {}), ('01e_clockin', 3.0, {})]),
 ('02_counter_cctv',    [('02a_counter', 1.35, {}), ('02b_cctv', 1.0, {'cctv': True})]),
 ('03_main_street_day', [('03a_main', 1.2, {'day': True}), ('03b_cruiser', 1.0, {'day': True})]),
 ('04_diner',           [('04a_diner', 1.0, {'day': True, 'warm': True}), ('04b_regular', 1.1, {'day': True, 'warm': True})]),
 ('05_church',          [('05a_church', 1.0, {'day': True}), ('05b_lawn', 1.0, {'day': True})]),
 ('06_ridge_creek',     [('06a_ridge', 0.8, {}), ('06b_creek', 1.0, {'creek': True}), ('06c_mouths', 0.9, {'creek': True})]),
 ('07_hide',            [('07_hide', 1.0, {})]),
 ('08_lights_out',      [('08_lights_out', 1.0, {'dark': True})]),
 ('09_store_chase',     [('09a_reveal', 1.0, {}), ('09b_escape', 1.6, {'shake': 2.0})]),
 ('10_lot_chase',       [('10_lot_chase', 1.0, {'shake': 2.0})]),
 ('11_sheriff_arrival', [('11_sheriff', 1.0, {})]),
 ('12_second_shift',    [('12_second_shift', 1.0, {})]),
 ('13_empty_lot_title', [('13_empty_lot', 1.0, {'fo': 1.5})]),
]
SEGS = []
for si, (name, parts) in enumerate(SCENES):
    s0 = int(round(B[si] * FPS)); s1 = int(round(B[si + 1] * FPS)); n = s1 - s0
    wsum = sum(p[1] for p in parts); acc = 0
    for pi, (d, w, o) in enumerate(parts):
        k = int(round(n * w / wsum)) if pi < len(parts) - 1 else n - acc
        SEGS.append(dict(id=f'{si+1:02d}{chr(97+pi)}', scene=name, src=d, n=k, t0=s0 + acc, **o)); acc += k

def seg_filter(s, vert):
    n = s['n']; d = n / FPS; cx = s.get('cx', 0.5)
    if vert:
        cw = 404  # 720 * 9/16
        f = f"crop={cw}:720:x='(iw-{cw})*{cx}':y=0,scale=1080:1920:flags=lanczos"
    else:
        f = "scale=1920:1080:flags=lanczos"
    if s.get('day'): f += ',eq=contrast=1.05:saturation=0.9:gamma=1.0,colorbalance=rs=-0.02:bs=0.03'
    elif s.get('creek'): f += ',curves=all=\'0/0 0.06/0.20 0.19/0.55 1/1\',eq=contrast=1.05:saturation=0.7,colorbalance=bs=0.06:bm=0.04'
    elif s.get('dark'): f += ',eq=contrast=1.12:saturation=0.7:brightness=-0.02,colorbalance=bs=0.08'
    else: f += ',eq=contrast=1.08:saturation=0.8:gamma=0.97,colorbalance=rs=-0.04:bs=0.07:rh=0.05:bh=-0.04'
    if s.get('warm'): f += ',colorbalance=rm=0.05:gm=0.02:bm=-0.04'
    if s.get('cctv'): f += ',eq=saturation=0.6'
    f += ',unsharp=5:5:0.5:5:5:0.0,vignette=PI/4.2,noise=alls=6:allf=t+u'
    if s.get('fi'): f += f",fade=t=in:st=0:d={s['fi']}"
    if s.get('fo'): f += f",fade=t=out:st={max(0, d - s['fo']):.3f}:d={s['fo']}"
    return f + ',format=yuv420p'

def make_seg(args):
    s, vert = args; out = f"{WK}seg_{'v' if vert else 'l'}_{s['id']}.mp4"
    have = nframes(s['src'])
    if have == 0: raise SystemExit('missing shot ' + s['src'])
    start = 0; pts = ''
    if have < s['n']:   # captured clip shorter than its slot: gently slow it (never below 0.6x) and hold the last frame
        r = max(0.6, have / s['n']); pts = f'setpts=PTS/{r:.4f},'
        print(f"note {s['id']} {s['src']}: have {have} need {s['n']} -> speed {r:.2f}")
    vf = pts + seg_filter(s, vert) + f',tpad=stop_mode=clone:stop_duration=3,fps={FPS}'
    run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-start_number', str(start), '-i', SH + s['src'] + '/%04d.jpg', '-vf', vf, '-frames:v', str(s['n']),
         '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]); return out

def title(vert):
    T0 = B[12] + 2.6; T1 = TOTAL - 0.3
    size = 150 if not vert else 118
    y = '(h-text_h)/2'
    a = f"if(lt(t,{T0}+1.4),(t-{T0})/1.4,if(gt(t,{T1}-0.8),({T1}-t)/0.8,1))"
    sub_y = '(h-text_h)/2+' + ('110' if not vert else '90')
    f = f"drawtext=fontfile={FONT_H}:text='HOLLOW CREEK':fontsize={size}:fontcolor=0xe8e2d0:alpha='max(0,min(1,{a}))':x=(w-text_w)/2:y={y}:shadowcolor=black@0.9:shadowx=4:shadowy=4:enable='between(t,{T0},{T1})'"
    return f

def build_video(vert):
    with ThreadPoolExecutor(3) as ex: files = list(ex.map(make_seg, [(s, vert) for s in SEGS]))
    build_video.last = files
    lst = WK + ('list_v.txt' if vert else 'list_l.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    out = WK + ('video_v.mp4' if vert else 'video_l.mp4')
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', title(vert) + ',format=yuv420p', '-r', str(FPS), '-frames:v', str(TF), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out]); return out

# ---------------- audio ----------------
def build_audio():
    L_OUT = B[7]; L_IN = B[8]          # lights-out scene: music drops to silence
    CH = B[8]; SH_T = B[10]; TI = B[12]
    A = []  # file, t, bus, opts
    def add(file, t, bus, **o): A.append(dict(file=file, t=t, bus=bus, **o))
    # music bed: dark theme, crossfaded sections
    add(MUS + 'loop/hc_theme_dark.wav', 0.0, 'music', ss=0, dur=L_OUT + 0.4, fi=2.0, fo=0.5, db=-9)
    add(MUS + 'raw/trailer_v3_dread.mp3', L_IN, 'music', ss=20, dur=TI - L_IN + 1.0, fi=0.3, fo=1.0, db=-8)
    add(MUS + 'loop/hc_theme_dark.wav', TI - 0.5, 'music', ss=100, dur=TOTAL - TI + 0.5, fi=1.5, fo=2.2, db=-6)
    add(MUS + 'loop/town_day.wav', B[2], 'music', ss=8, dur=B[5] - B[2], fi=1.5, fo=2.5, db=-17)
    add(GA + 'mtzion-hymn.mp3', B[4], 'music', ss=4, dur=B[5] - B[4] + 1.0, fi=2.0, fo=2.0, db=-20)
    # ambience / sfx
    add(SFX + 'sfx-crickets.mp3', 0.0, 'sfx', dur=B[2], fi=1.0, fo=2.0, db=-20, loop=True)
    add(SFX + 'sfx-fluoro.mp3', B[1], 'sfx', dur=B[2] - B[1], fi=1.0, fo=1.0, db=-24, loop=True)
    add(SFX + 'sfx-pumpbell.mp3', B[2] + 0.3, 'sfx', db=-18)
    add(SFX + 'sfx-crickets.mp3', B[5], 'sfx', dur=B[6] - B[5], fi=1.5, fo=1.5, db=-22, loop=True)
    add(SFX + 'sfx-whoosh.mp3', B[5] - 0.4, 'sfx', db=-16)
    add(SFX + 'sfx-heartbeat.mp3', B[6], 'sfx', dur=B[7] - B[6], fi=1.0, fo=0.3, db=-13, loop=True)
    add(SFX + 'sfx-hit.mp3', L_OUT + 1.3, 'sfx', db=-8)                        # breaker / lights die
    add(SFX + 'sfx-fluoro.mp3', L_OUT, 'sfx', dur=1.4, fo=0.6, db=-14)
    add(SFX + 'sfx-heartbeat.mp3', L_OUT + 2.0, 'sfx', dur=L_IN - L_OUT - 2.0, fi=0.8, fo=0.5, db=-9)
    add(GA + 'monster-scream.mp3', CH + 1.25, 'sfx', db=-7)                     # disguise drop
    add(SFX + 'sfx-riser.mp3', CH - 0.3, 'sfx', db=-12)
    add(SFX + 'sfx-hit.mp3', B[9], 'sfx', db=-12)
    add(SFX + 'sfx-whoosh.mp3', B[10] - 0.3, 'sfx', db=-14)
    # VO
    for i in range(8): add(VO + ['vo_01_bernie.trim.wav', 'vo_02_bernie.trim.wav', 'vo_03_boone.trim.wav', 'vo_04_dess.trim.wav', 'vo_05_bernie.trim.wav', 'vo_06_bernie.trim.wav', 'vo_07_bernie.trim.wav', 'vo_08_bernie.trim.wav'][i], VT[i], 'vo', db=1.5)
    ins = []; fl = []; labels = {'music': [], 'vo': [], 'sfx': []}
    for i, a in enumerate(A):
        ins += ['-i', a['file']]; f = f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo"
        if a.get('loop'): f += ',aloop=loop=-1:size=2000000000'
        if 'ss' in a: f += f",atrim=start={a['ss']}"
        if 'dur' in a: f += f",atrim=duration={a['dur']}"
        f += ',asetpts=PTS-STARTPTS'
        if a.get('fi'): f += f",afade=t=in:st=0:d={a['fi']}"
        if a.get('fo') and 'dur' in a: f += f",afade=t=out:st={max(0, a['dur'] - a['fo']):.3f}:d={a['fo']}"
        f += f",volume={a.get('db', 0)}dB,adelay={int(a['t'] * 1000)}|{int(a['t'] * 1000)}[a{i}]"; fl.append(f); labels[a['bus']].append(f'[a{i}]')
    # synthesized sheriff: siren wail + engine rumble (no siren sample on disk)
    k = len(A)
    fl.append(f"sine=f=750:r=48000:d={B[11]-SH_T+1.0:.2f},vibrato=f=0.45:d=0.35,tremolo=f=0.45:d=0.3,lowpass=f=2500,aformat=channel_layouts=stereo,afade=t=in:st=0:d=1.2,afade=t=out:st={B[11]-SH_T-0.6:.2f}:d=1.6,volume=-17dB,adelay={int(SH_T*1000)}|{int(SH_T*1000)}[sir]")
    fl.append(f"anoisesrc=r=48000:a=0.6:d={B[11]-SH_T+0.5:.2f}:c=brown,lowpass=f=160,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.8,afade=t=out:st={B[11]-SH_T-1.5:.2f}:d=2.0,volume=-10dB,adelay={int(SH_T*1000)}|{int(SH_T*1000)}[eng]")
    labels['sfx'] += ['[sir]', '[eng]']
    for b in labels: fl.append(''.join(labels[b]) + f"amix=inputs={len(labels[b])}:normalize=0:duration=longest,apad=whole_dur={TOTAL},atrim=0:{TOTAL}[{b}]")
    fl.append('[vo]asplit=2[vo1][vo2]')
    fl.append('[music][vo1]sidechaincompress=threshold=0.02:ratio=8:attack=20:release=450:makeup=1[md]')
    fl.append('[vo2]highpass=f=85,acompressor=threshold=-19dB:ratio=3:attack=4:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=3.5,equalizer=f=220:t=q:w=1:g=-1.5[voc]')
    fl.append('[md][voc][sfx]amix=inputs=3:normalize=0,alimiter=limit=0.89[pre]')
    raw = WK + 'mix_pre.wav'
    run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[pre]', '-t', str(TOTAL), '-ar', '48000', raw])
    # two-pass loudnorm to -14 LUFS
    r = subprocess.run(['ffmpeg', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', ln + ',aresample=48000', WK + 'mix.wav'])

def timeline():
    out = {'total': TOTAL, 'vo_starts': [round(x, 2) for x in VT], 'vo_ends': [round(x, 2) for x in VO_END], 'scenes': []}
    for si, (name, _) in enumerate(SCENES): out['scenes'].append([name, round(B[si], 2), round(B[si + 1], 2)])
    out['segs'] = [[s['id'], s['src'], s['t0'], s['n']] for s in SEGS]
    return out

if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'both'
    print(json.dumps(timeline(), indent=1))
    build_audio(); print('audio done, total', TOTAL)
    if mode == 'audio': sys.exit(0)
    for v in ([False] if mode == 'land' else [True] if mode == 'vert' else [False, True]):
        vid = build_video(v); final = ROOT + ('/HOLLOW-CREEK-trailer-v4-9x16.mp4' if v else '/HOLLOW-CREEK-trailer-v4-16x9.mp4')
        run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', WK + 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', os.environ.get('CRF', '25'), '-preset', 'slow', '-pix_fmt', 'yuv420p',
             '-c:a', 'aac', '-b:a', '128k', '-t', str(TOTAL), '-movflags', '+faststart', final]); print('wrote', final)
    if mode in ('both', 'land'): contact_sheet()

def contact_sheet():
    # one mid-frame per cut segment of the 16:9 edit, tiled 5 wide, labelled with segment id + source shot
    files = getattr(build_video, 'last', None) or [f"{WK}seg_l_{s['id']}.mp4" for s in SEGS]
    tiles = []
    for s, f in zip(SEGS, files):
        t = f"{WK}cs_{s['id']}.jpg"
        run(['ffmpeg', '-y', '-v', 'error', '-ss', f"{s['n'] / FPS / 2:.3f}", '-i', f, '-frames:v', '1', '-vf',
             f"scale=384:216,drawtext=fontfile={FONT_T}:text='{s['id']} {s['src']}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6", t])
        tiles.append(t)
    lst = WK + 'cs_list.txt'; open(lst, 'w').write(''.join("file '" + t + "'" + chr(10) for t in tiles))
    rows = (len(tiles) + 4) // 5
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', f'tile=5x{rows}:padding=4:color=black', '-frames:v', '1', '-q:v', '3', ROOT + '/contact-sheet.jpg'])
    print('wrote', ROOT + '/contact-sheet.jpg')
