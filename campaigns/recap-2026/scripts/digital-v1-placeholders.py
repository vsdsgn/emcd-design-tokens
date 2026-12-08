#!/usr/bin/env python3
"""PLACEHOLDER media for theme digital-v1 + its manifest, in the FINAL asset structure.
Real media (ChatGPT / Higgsfield) replaces files 1:1; then run scripts/digital-v1-manifest.py (keeps ids, re-probes files, resets QA).
Every placeholder is visibly labelled PLACEHOLDER. Joins are exact: master frames are identical PNGs, so the
reveal end, the loop start/end and the transition end are the same picture (tests the seam logic honestly).
Run: python3 scripts/digital-v1-placeholders.py"""
import json, os, subprocess, sys, tempfile, datetime
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'digital-v1')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
SIZE, FPS = 720, 60
DUR = {'reveal': 2.0, 'loop': 4.0, 'transition': 2.0}
SCENES = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'fleet', 'network', 'efficiency', 'dna', 'poster', 'next']
SHARED = SCENES               # every scene has a neutral shared version (users without an archetype); archetype folders override per scene.
                              # Which scenes differ per archetype is a storyboard decision expressed only by the files present.
PER_ARCH = ['dna', 'poster', 'next']
ARCH = {'explorer': '0x1f5f5b', 'builder': '0x6b4a12', 'keeper': '0x1f5a2c', 'optimizer': '0x175066', 'titan': '0x5a1650'}
SHARED_COLOR = '0x2a2140'
FFMPEG = ['ffmpeg', '-v', 'error', '-y']
X264 = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-g', str(FPS), '-movflags', '+faststart', '-an']

from PIL import Image, ImageDraw, ImageFont
F = {k: ImageFont.truetype(FONT, v) for k, v in {'xl': 54, 'l': 44, 'm': 30, 's': 26, 'xs': 20}.items()}
R_ORBIT, DOT = 150, 10

def hexrgb(c): c = c.replace('0x', ''); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))

def card(folder, scene, color):
    im = Image.new('RGB', (SIZE, SIZE), hexrgb(color)); d = ImageDraw.Draw(im)
    d.rectangle([24, 24, SIZE - 25, SIZE - 25], outline=(110, 110, 120), width=2)
    for y, t, f in [(250, 'PLACEHOLDER', 'xl'), (330, f'digital-v1 / {folder}', 'm'), (380, scene, 'l'), (640, 'not final art \u00b7 replace with storyboard media', 'xs')]:
        w = d.textlength(t, font=F[f]); d.text(((SIZE - w) / 2, y), t, font=F[f], fill=(235, 235, 240))
    return im

def frame(base, angle, label=None, alpha=0.0, fade=1.0):
    im = base.copy(); d = ImageDraw.Draw(im)
    import math
    cx, cy = SIZE / 2 + R_ORBIT * math.cos(angle), SIZE / 2 + R_ORBIT * math.sin(angle)
    d.rectangle([cx - DOT, cy - DOT, cx + DOT, cy + DOT], fill=(235, 235, 240))
    if label and alpha > 0:
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay); w = ld.textlength(label, font=F['s'])
        ld.text(((SIZE - w) / 2, 470), label, font=F['s'], fill=(235, 235, 240, int(255 * alpha))); im = Image.alpha_composite(im.convert('RGBA'), lay).convert('RGB')
    if fade < 1: im = Image.blend(Image.new('RGB', im.size, (0, 0, 0)), im, fade)
    return im

def write(frames, out):
    p = subprocess.Popen(FFMPEG + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{SIZE}x{SIZE}', '-r', str(FPS), '-i', '-'] + X264 + [out], stdin=subprocess.PIPE)
    for im in frames: p.stdin.write(im.tobytes())
    p.stdin.close(); assert p.wait() == 0

def mid(i, n):  # label visible only mid-clip so both ends stay equal to the master frame
    t = i / (n - 1); return 0.0 if t < 0.12 or t > 0.88 else 1.0

def enc_loop(base, out, d):
    import math; n = int(d * FPS)   # frames 0..n-1; frame n would be frame 0 again (seamless)
    write((frame(base, 2 * math.pi * i / n, 'LOOP', mid(i, n)) for i in range(n)), out)

def enc_reveal(base, out, d):
    n = int(d * FPS) + 1
    write((frame(base, 0, 'REVEAL', mid(i, n), fade=min(1, i / (0.6 * (n - 1)))) for i in range(n)), out)

def enc_transition(a, b, out, d, label):
    n = int(d * FPS) + 1
    def f(i):
        t = i / (n - 1); e = t * t * (3 - 2 * t); off = int(round(SIZE * e))
        A, B = frame(a, 0), frame(b, 0); im = Image.new('RGB', (SIZE, SIZE)); im.paste(A, (-off, 0)); im.paste(B, (SIZE - off, 0))
        if 0 < mid(i, n): d = ImageDraw.Draw(im); w = d.textlength(label, font=F['s']); d.text(((SIZE - w) / 2, 470), label, font=F['s'], fill=(235, 235, 240))
        return im
    write((f(i) for i in range(n)), out)

def probe(path):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,nb_frames,r_frame_rate:format=duration', '-of', 'json', path], capture_output=True, text=True, check=True).stdout)
    s = o['streams'][0]; return int(s['width']), int(s['height']), float(o['format'].get('duration', 0) or 0)

def main():
    assets = []
    with tempfile.TemporaryDirectory() as tmp:
        masters = {}
        for sc in SHARED: masters[('shared', sc)] = card('shared', sc, SHARED_COLOR)
        for a, col in ARCH.items():
            for sc in PER_ARCH: masters[(a, sc)] = card(a, sc, col)
        def add(folder, scene, kind, rel, start, end, extra=None):
            path = os.path.join(ROOT, rel); w, h, d = (SIZE, SIZE, 0.0) if rel.endswith('.webp') else probe(path)
            assets.append({'id': rel.rsplit('.', 1)[0], 'theme': 'digital-v1', 'archetype': folder, 'scene': scene, 'kind': kind, **(extra or {}), 'file': rel,
                           'start_frame': start, 'end_frame': end, 'duration_s': round(d, 3), 'fps': FPS if kind != 'still' else 0, 'width': w, 'height': h,
                           'codec': 'webp' if kind == 'still' else 'h264', 'container': 'webp' if kind == 'still' else 'mp4', 'audio': False, 'faststart': kind != 'still',
                           'bytes': os.path.getsize(path), 'qa': 'placeholder', 'qa_notes': 'generated placeholder, not storyboard art'})
        mf = lambda f, s: f'{f}/{s}@master'
        for (folder, sc), m in masters.items():
            os.makedirs(os.path.join(ROOT, folder), exist_ok=True)
            frame(m, 0).save(os.path.join(ROOT, folder, f'{sc}.webp'), 'WEBP', quality=85)
            add(folder, sc, 'still', f'{folder}/{sc}.webp', mf(folder, sc), mf(folder, sc))
            if sc == 'genesis' or folder != 'shared' and sc == 'dna':  # reveals: the opening scene, and the archetype reveal (DNA)
                enc_reveal(m, os.path.join(ROOT, folder, f'{sc}.reveal.mp4'), DUR['reveal'])
                add(folder, sc, 'reveal', f'{folder}/{sc}.reveal.mp4', 'black', mf(folder, sc))
            enc_loop(m, os.path.join(ROOT, folder, f'{sc}.loop.mp4'), DUR['loop'])
            add(folder, sc, 'loop', f'{folder}/{sc}.loop.mp4', mf(folder, sc), mf(folder, sc))
        def trans(fa, a, fb, b, folder):
            rel = f'{folder}/{a}__{b}.mp4'
            enc_transition(masters[(fa, a)], masters[(fb, b)], os.path.join(ROOT, rel), DUR['transition'], f'TRANSITION {a} > {b}')
            add(folder, b, 'transition', rel, mf(fa, a), mf(fb, b), {'from': a, 'to': b})
        for a, b in zip(SHARED, SHARED[1:]):
            trans('shared', a, 'shared', b, 'shared'); trans('shared', b, 'shared', a, 'shared')
        for arch in ARCH:
            chain = [('shared', 'efficiency')] + [(arch, s) for s in PER_ARCH]
            for (fa, a), (fb, b) in zip(chain, chain[1:]):
                trans(fa, a, fb, b, arch); trans(fb, b, fa, a, arch)
    man = {'theme': 'digital-v1', 'version': '0.1.0-placeholder', 'generated_at': datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).replace(microsecond=0).isoformat() + 'Z',
           'placeholder': True, 'aspect': 1, 'scenes': SCENES, 'assets': assets}
    json.dump(man, open(os.path.join(ROOT, 'manifest.json'), 'w'), indent=1)
    print(len(assets), 'assets', sum(a['bytes'] for a in assets) // 1024, 'KB')
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'digital-v1-manifest.py'), '--strict'], check=True)  # same validator as real media

if __name__ == '__main__': main()
