#!/usr/bin/env python3
"""HOLLOW CREEK trailer v3: edit + mix. Reads spec.py; writes 2.39:1 (letterboxed 1080p) and 9:16 MP4s. Tool only; nothing here touches the game.
Usage: python3 build.py [land|vert|both]"""
import subprocess, sys, os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spec
ROOT = '/workspace/hc-trailer-v3'; WK = ROOT + '/work/'; FPS = 24; A3 = spec.A3
FONT_T = '/workspace/hollow-creek/trailer/fonts/SpecialElite-Regular.ttf'; FONT_H = '/workspace/hollow-creek/trailer/fonts/Rye-Regular.ttf'
def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(' '.join(cmd)[:400]); print(r.stderr[-1500:]); sys.exit(1)
def fdir(src): return (spec.V3 + src[3:] if src.startswith('v3:') else spec.V2 + src[3:]) + '/'
def src_h(src): return 536 if src.startswith('v3:') else 720
def seg_filter(s, vert):
    n = s['n']; d = n / FPS; H = src_h(s['src']); W = 1280; fi = s.get('fi', 0); fo = s.get('fo', 0); cy = s.get('cy', 0.5); cx = s.get('cx', 0.5)
    z0, z1 = s.get('zoom', (1.0, 1.0)); sh = s.get('shake', 0)
    if sh and z0 == z1: z0 = z1 = 1.0 + sh * 2.5 / 1280
    f = f"scale=w='trunc({W}*({z0}+({z1}-{z0})*t/{d:.3f})/2)*2':h=-2:eval=frame:flags=bicubic," if (z0 != 1.0 or z1 != 1.0) else ''
    shx = f"+{sh}*sin(t*53)" if sh else ''; shy = f"+{sh}*sin(t*71+1)" if sh else ''
    if vert:
        ch = H; cw = int(ch * 9 / 16 / 2) * 2
        f += f"crop={cw}:{ch}:x='(iw-{cw})*{cx}{shx}':y='(ih-{ch})*0.5{shy}',scale=1080:1920:flags=lanczos"
    else:
        ch = 536
        f += f"crop={W}:{ch}:x='(iw-{W})*0.5{shx}':y='(ih-{ch})*{cy}{shy}',scale=1920:804:flags=lanczos,pad=1920:1080:0:138:black"
    if s.get('mb'): f += ',tmix=frames=3'
    f += ',eq=contrast=1.1:saturation=0.78:gamma=0.95,colorbalance=rs=-0.05:bs=0.08:rh=0.07:bh=-0.05:rm=0.02:bm=0.02'
    f += ',unsharp=5:5:0.6:5:5:0.0,vignette=PI/4.0,noise=alls=7:allf=t+u'
    if s.get('flick'): f += ",eq=brightness='-0.42*gt(sin(t*37)*sin(t*91+2),0.55)':eval=frame"
    if fi: f += f',fade=t=in:st=0:d={fi}'
    if fo: f += f',fade=t=out:st={d - fo:.3f}:d={fo}'
    return f + ',format=yuv420p'
def make_seg(args):
    s, vert = args; out = f"{WK}seg3_{'v' if vert else 'l'}_{s['id']}.mp4"
    if s['src'] == 'black':
        w, h = (1080, 1920) if vert else (1920, 1080)
        run(['ffmpeg', '-y', '-v', 'error', '-f', 'lavfi', '-i', f"color=c=black:s={w}x{h}:r={FPS}", '-frames:v', str(s['n']), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out]); return out
    run(['ffmpeg', '-y', '-v', 'error', '-framerate', str(FPS), '-start_number', str(s['start']), '-i', fdir(s['src']) + '%04d.jpg', '-frames:v', str(s['n']),
         '-vf', seg_filter(s, vert), '-r', str(FPS), '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p', out]); return out
def drawtexts(vert):
    parts = []
    for T in spec.TEXTS:
        font = FONT_H if T.get('font') == 'head' else FONT_T
        size = int(T['size'] * (0.62 if vert else 1)); txt = T['text'].replace("'", "\u2019").replace(':', '\\:')
        y = T['y'];  fi = T.get('fi', 0.4); fo = T.get('fo', 0.4)
        a = f"if(lt(t,{T['t0']}+{fi}),(t-{T['t0']})/{fi},if(gt(t,{T['t1']}-{fo}),({T['t1']}-t)/{fo},1))"
        BOX = ':box=1:boxcolor=black@0.42:boxborderw=18' if ('h*0.8' in y or 'h*0.87' in y) else ''
        parts.append(f"drawtext=fontfile={font}:text='{txt}':fontsize={size}:fontcolor={T.get('color', 'white')}:alpha='max(0,min(1,{a}))':x=(w-text_w)/2:y={y}:shadowcolor=black@0.8:shadowx=2:shadowy=2{BOX}:enable='between(t,{T['t0']},{T['t1']})'")
    return ','.join(parts)
def build_video(vert):
    with ThreadPoolExecutor(3) as ex: files = list(ex.map(make_seg, [(s, vert) for s in spec.SEGS]))
    lst = WK + ('list3_v.txt' if vert else 'list3_l.txt'); open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    out = WK + ('video3_v.mp4' if vert else 'video3_l.mp4')
    run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', drawtexts(vert), '-r', str(FPS), '-c:v', 'libx264', '-crf', '15', '-preset', 'medium', '-pix_fmt', 'yuv420p', out]); return out
def prep_theme():
    th = A3 + 'theme.mp3'; bl = spec.at('maindusk', 2.6) - 1.6
    run(['ffmpeg', '-y', '-v', 'error', '-i', th, '-af', f'atrim=0:{bl:.2f},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.5', '-ar', '48000', '-ac', '2', WK + 'theme_bright.wav'])
    # tape-stretch: successive slices of the song played slower and lower, darker each time
    pcs = [(2.0, 0.93), (2.0, 0.82), (1.8, 0.70), (1.6, 0.58), (1.4, 0.46), (1.2, 0.35)]; ss = bl; ins = []; fl = []
    for i, (L, r) in enumerate(pcs):
        ins += ['-ss', f'{ss:.2f}', '-t', f'{L}', '-i', th]; ss += L
        fl.append(f'[{i}:a]aresample=48000,asetrate={int(48000 * r)},aresample=48000,lowpass=f={int(7000 * r)},vibrato=f=5:d=0.25,aecho=0.8:0.7:90:0.3[p{i}]')
    chain = '[p0]'
    for i in range(1, len(pcs)): chain += f'[p{i}]acrossfade=d=0.12:c1=tri:c2=tri[x{i}];[x{i}]' if i < len(pcs) - 1 else f'[p{i}]acrossfade=d=0.12'
    chain = '[p0]' + ''.join(f'[p{i}]acrossfade=d=0.12[x{i}];[x{i}]' if i < len(pcs) - 1 else f'[p{i}]acrossfade=d=0.12' for i in range(1, len(pcs)))
    fl.append(chain + ',afade=t=out:st=9:d=7,aformat=channel_layouts=stereo[o]')
    run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[o]', '-ar', '48000', WK + 'theme_warp.wav'])
    # last line of the song, returned slow, low and wrong
    run(['ffmpeg', '-y', '-v', 'error', '-ss', '108', '-t', '9', '-i', th, '-af', 'aresample=48000,asetrate=26000,aresample=48000,lowpass=f=2800,vibrato=f=4:d=0.3,aecho=0.8:0.8:140|230:0.35|0.25,afade=t=in:st=0:d=1.0,afade=t=out:st=9:d=4,aformat=channel_layouts=stereo', WK + 'theme_sting.wav'])
def build_audio():
    prep_theme()
    rep = {'THEME_BRIGHT': WK + 'theme_bright.wav', 'THEME_WARP': WK + 'theme_warp.wav', 'THEME_STING': WK + 'theme_sting.wav'}
    ins = []; fl = []; labels = {'music': [], 'vo': [], 'sfx': []}
    for i, a in enumerate(spec.AUDIO):
        ins += ['-i', rep.get(a['file'], a['file'])]; f = f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo"
        if a.get('loop'): f += ',aloop=loop=-1:size=2000000'
        if 'ss' in a: f += f",atrim=start={a['ss']}"
        if 'dur' in a: f += f",atrim=duration={a['dur']}"
        f += ',asetpts=PTS-STARTPTS'
        if a.get('fx'): f += ',' + a['fx']
        if a.get('fi'): f += f",afade=t=in:st=0:d={a['fi']}"
        if a.get('fo'): f += f",afade=t=out:st={a['dur'] - a['fo']}:d={a['fo']}"
        f += f",volume={a.get('db', 0)}dB,adelay={int(a['t'] * 1000)}|{int(a['t'] * 1000)}[a{i}]"; fl.append(f); labels[a['bus']].append(f'[a{i}]')
    tot = spec.TOTAL
    for b in labels: fl.append(''.join(labels[b]) + f"amix=inputs={len(labels[b])}:normalize=0:duration=longest,apad=whole_dur={tot},atrim=0:{tot}[{b}]")
    fl.append('[vo]asplit=2[vo1][vo2]')
    fl.append('[music][vo1]sidechaincompress=threshold=0.015:ratio=7:attack=15:release=500:makeup=1[md]')
    fl.append('[vo2]highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3200:t=q:w=1:g=3[voc]')
    fl.append('[md][voc][sfx]amix=inputs=3:normalize=0,alimiter=limit=0.89,loudnorm=I=-15:TP=-1.5:LRA=11[out]')
    run(['ffmpeg', '-y', '-v', 'error'] + ins + ['-filter_complex', ';'.join(fl), '-map', '[out]', '-t', str(tot), '-ar', '48000', WK + 'mix3.wav'])
if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'both'
    build_audio(); print('audio done, total', spec.TOTAL)
    for v in ([False] if mode == 'land' else [True] if mode == 'vert' else [False, True]):
        vid = build_video(v); final = ROOT + ('/HOLLOW-CREEK-trailer-v3-vertical-9x16.mp4' if v else '/HOLLOW-CREEK-trailer-v3-1080p.mp4')
        run(['ffmpeg', '-y', '-v', 'error', '-i', vid, '-i', WK + 'mix3.wav', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', final]); print('wrote', final)
