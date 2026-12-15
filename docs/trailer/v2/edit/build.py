#!/usr/bin/env python3
"""HOLLOW CREEK trailer v2: edit + mix. Reads spec.py (SEGS, TEXTS, AUDIO) and the captured frames; writes 16:9 1080p and 9:16 1080x1920 MP4s.
Usage: python3 build.py [land|vert|both] [--audio-only]   Tool only; nothing here touches the game."""
import subprocess, sys, os, json
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spec
ROOT = '/workspace/hc-trailer-v2'; FR = ROOT + '/frames/'; WK = ROOT + '/work/'; FPS = 24
FONT_T = '/workspace/hollow-creek/trailer/fonts/SpecialElite-Regular.ttf'; FONT_H = '/workspace/hollow-creek/trailer/fonts/Rye-Regular.ttf'
def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(' '.join(cmd)[:300]); print(r.stderr[-1500:]); sys.exit(1)
def seg_filter(s, vert):
    n = s['n']; d = n / FPS; fi = s.get('fi', 0); fo = s.get('fo', 0)
    pre = ''
    if s.get('zoom'):
        z0, z1 = s['zoom']; pre = f"scale=w='trunc(1280*({z0}+({z1}-{z0})*t/{d:.3f})/2)*2':h=-2:eval=frame:flags=bicubic,crop=1280:720,"
    if vert:
        cw = 405; x = int((1280 - cw) * s.get('cx', 0.5)); f = f'crop={cw}:720:{x}:0,scale=1080:1920:flags=lanczos'
    else: f = 'scale=1920:1080:flags=lanczos'
    f = pre + f
    f += ',unsharp=5:5:0.7:5:5:0.0,eq=contrast=1.06:saturation=0.9:gamma=0.97,vignette=PI/4.2,noise=alls=6:allf=t+u'
    if fi: f += f',fade=t=in:st=0:d={fi}'
    if fo: f += f',fade=t=out:st={d - fo:.3f}:d={fo}'
    return f + ',format=yuv420p'
def make_seg(args):
    s, vert = args; out = f"{WK}seg_{'v' if vert else 'l'}_{s['id']}.mp4"
    if s['src'] == 'black':
        w, h = (1080, 1920) if vert else (1920, 1080)
        run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"color=c=black:s={w}x{h}:r={FPS}", '-frames:v', str(s['n']), '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', out]); return out
    run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-start_number', str(s['start']), '-i', FR + s['src'] + '/%04d.jpg', '-frames:v', str(s['n']),
         '-vf', seg_filter(s, vert), '-r', str(FPS), '-c:v', 'libx264', '-crf', '12', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]); return out
def drawtexts(vert):
    parts = []
    for T in spec.TEXTS:
        sc = 0.62 if vert else 1.0; font = FONT_H if T.get('font') == 'head' else FONT_T
        size = int(T['size'] * (0.62 if vert else 1)); txt = T['text'].replace("'", "\u2019").replace(':', '\\:')
        y = T['y'] if not vert else T.get('yv', T['y'])
        a = f"if(lt(t,{T['t0']}+{T.get('fi', 0.4)}),(t-{T['t0']})/{T.get('fi', 0.4)},if(gt(t,{T['t1']}-{T.get('fo', 0.4)}),({T['t1']}-t)/{T.get('fo', 0.4)},1))"
        BOX = ':box=1:boxcolor=black@0.42:boxborderw=18' if ('h*0.8' in y or 'h*0.87' in y) else ''
        parts.append(f"drawtext=fontfile={font}:text='{txt}':fontsize={size}:fontcolor={T.get('color', 'white')}:alpha='max(0,min(1,{a}))*{T.get('alpha', 1)}':x=(w-text_w)/2:y={y}:shadowcolor=black@0.8:shadowx=2:shadowy=2{BOX}:enable='between(t,{T['t0']},{T['t1']})'")
    return ','.join(parts)
def build_video(vert):
    segs = [s for s in spec.SEGS]
    with ThreadPoolExecutor(3) as ex: files = list(ex.map(make_seg, [(s, vert) for s in segs]))
    lst = WK + ('list_v.txt' if vert else 'list_l.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    out = WK + ('video_v.mp4' if vert else 'video_l.mp4')
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', drawtexts(vert), '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', out]); return out
def build_audio():
    ins = []; fl = []; labels = {'music': [], 'vo': [], 'sfx': []}
    for i, a in enumerate(spec.AUDIO):
        ins += ['-i', a['file']]; f = f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo"
        if 'ss' in a: f += f",atrim=start={a['ss']}"
        if 'dur' in a: f += f",atrim=duration={a['dur']}"
        f += ',asetpts=PTS-STARTPTS'
        if a.get('fx'): f += ',' + a['fx']
        if a.get('fi'): f += f",afade=t=in:st=0:d={a['fi']}"
        if a.get('fo'): f += f",afade=t=out:st={a['dur'] - a['fo']}:d={a['fo']}"
        f += f",volume={a.get('db', 0)}dB,adelay={int(a['t'] * 1000)}|{int(a['t'] * 1000)}[a{i}]"; fl.append(f); labels[a['bus']].append(f'[a{i}]')
    tot = spec.TOTAL
    for b in labels:
        if not labels[b]: labels[b] = None; continue
        fl.append(''.join(labels[b]) + f"amix=inputs={len(labels[b])}:normalize=0:duration=longest,apad=whole_dur={tot},atrim=0:{tot}[{b}]")
    fl.append('[vo]asplit=2[vo1][vo2]')
    fl.append('[music][vo1]sidechaincompress=threshold=0.02:ratio=9:attack=15:release=450:makeup=1[md]')
    fl.append('[vo2]highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3200:t=q:w=1:g=3[voc]')
    fl.append('[md][voc][sfx]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-16:TP=-1.5:LRA=9[out]')
    run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[out]', '-t', str(tot), '-ar', '48000', WK + 'mix.wav'])
if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'both'
    build_audio()
    for v in ([False] if mode == 'land' else [True] if mode == 'vert' else [False, True]):
        vid = build_video(v); final = ROOT + ('/HOLLOW-CREEK-trailer-v2-vertical-9x16.mp4' if v else '/HOLLOW-CREEK-trailer-v2-1080p.mp4')
        run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', WK + 'mix.wav', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final]); print('wrote', final)

