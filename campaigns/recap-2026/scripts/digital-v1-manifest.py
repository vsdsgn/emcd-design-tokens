#!/usr/bin/env python3
"""Rebuild public/themes/digital-v1/manifest.json from the files on disk and validate them (asset intake gate).
Naming (per folder shared/ explorer/ builder/ keeper/ optimizer/ titan/):
  <scene>.webp  static fallback · <scene>.reveal.mp4  appearance · <scene>.loop.mp4  seamless cycle · <from>__<to>.mp4  transition
Frames: loop starts/ends on <folder>/<scene>@master; reveal ends on it; a transition goes from the master of <from>
(the archetype folder if it has that scene, else shared) to the master of <to> in the folder it lives in.
QA: a replaced file (new sha256) gets qa=pending; unchanged files keep their status; --approve <id>… sets approved.
Checks: H.264, yuv420p, no audio, faststart, square, fps 60 (24 allowed with a warning), loop/reveal ends exist.
Run: python3 scripts/digital-v1-manifest.py [--approve id ...] [--strict]"""
import hashlib, json, os, subprocess, sys, datetime
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'themes', 'digital-v1')
FOLDERS = ['shared', 'explorer', 'builder', 'keeper', 'optimizer', 'titan']
SCENES = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'fleet', 'network', 'efficiency', 'dna', 'poster', 'next']
args = sys.argv[1:]; approve = set(args[args.index('--approve') + 1:]) if '--approve' in args else set(); strict = '--strict' in args
old = {}
try: old = {a['id']: a for a in json.load(open(os.path.join(ROOT, 'manifest.json')))['assets']}
except Exception: pass

def probe(path):
    o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path], capture_output=True, text=True, check=True).stdout)
    v = next(s for s in o['streams'] if s['codec_type'] == 'video'); audio = any(s['codec_type'] == 'audio' for s in o['streams'])
    n, d = v['r_frame_rate'].split('/'); head = open(path, 'rb').read(1 << 16)
    fast = head.find(b'moov') != -1 and (head.find(b'mdat') == -1 or head.find(b'moov') < head.find(b'mdat'))
    return {'codec': v['codec_name'], 'pix': v.get('pix_fmt'), 'w': v['width'], 'h': v['height'], 'fps': round(int(n) / int(d), 3), 'dur': float(o['format']['duration']), 'audio': audio, 'fast': fast}

errors, warns, assets = [], [], []
have = {(f, s) for f in FOLDERS for s in SCENES if os.path.exists(os.path.join(ROOT, f, f'{s}.loop.mp4')) or os.path.exists(os.path.join(ROOT, f, f'{s}.webp'))}
mf = lambda f, s: f'{f}/{s}@master'
src_folder = lambda f, s: f if (f, s) in have else 'shared'
for f in FOLDERS:
    d = os.path.join(ROOT, f)
    if not os.path.isdir(d): continue
    for name in sorted(os.listdir(d)):
        rel = f'{f}/{name}'; path = os.path.join(d, name); base = name.rsplit('.', 1)[0]
        if name.endswith('.webp'): kind, scene, start, end, ex = 'still', base, mf(f, base), mf(f, base), {}
        elif name.endswith('.reveal.mp4'): kind, scene = 'reveal', name[:-11]; start, end, ex = 'black', mf(f, scene), {}
        elif name.endswith('.loop.mp4'): kind, scene = 'loop', name[:-9]; start = end = mf(f, scene); ex = {}
        elif name.endswith('.mp4') and '__' in base:
            a, b = base.split('__'); kind, scene = 'transition', b; ex = {'from': a, 'to': b}
            start, end = mf(src_folder(f, a), a), mf(src_folder(f, b), b)
            if (src_folder(f, a), a) not in have or (src_folder(f, b), b) not in have: errors.append(f'{rel}: no loop/still for an end')
        else: warns.append(f'{rel}: unknown file name, ignored'); continue
        if scene not in SCENES: errors.append(f'{rel}: unknown scene "{scene}"'); continue
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()[:16]
        aid = rel.rsplit('.', 1)[0]; prev = old.get(aid, {})
        qa = 'approved' if aid in approve else prev.get('qa', 'pending') if prev.get('sha') in (sha, None) and prev else 'pending'
        if kind == 'still':
            from PIL import Image
            w, h = Image.open(path).size; meta = {'duration_s': 0, 'fps': 0, 'width': w, 'height': h, 'codec': 'webp', 'container': 'webp', 'faststart': False}
        else:
            p = probe(path); meta = {'duration_s': round(p['dur'], 3), 'fps': p['fps'], 'width': p['w'], 'height': p['h'], 'codec': 'h264' if p['codec'] == 'h264' else p['codec'], 'container': 'mp4', 'faststart': p['fast']}
            if p['codec'] != 'h264': errors.append(f'{rel}: codec {p["codec"]} (need h264)')
            if p['pix'] != 'yuv420p': errors.append(f'{rel}: pix_fmt {p["pix"]} (need yuv420p)')
            if p['audio']: errors.append(f'{rel}: has audio (must be silent)')
            if not p['fast']: errors.append(f'{rel}: not faststart (moov after mdat)')
            if p['fps'] not in (60, 24): errors.append(f'{rel}: fps {p["fps"]}')
            elif p['fps'] == 24: warns.append(f'{rel}: 24 fps (60 fps derivative expected after QA)')
        if meta['width'] != meta['height']: errors.append(f'{rel}: not square {meta["width"]}x{meta["height"]}')
        assets.append({'id': aid, 'theme': 'digital-v1', 'archetype': f, 'scene': scene, 'kind': kind, **ex, 'file': rel, 'start_frame': start, 'end_frame': end,
                       **meta, 'audio': False, 'bytes': os.path.getsize(path), 'sha': sha, 'qa': qa, 'qa_notes': prev.get('qa_notes', '') if qa == prev.get('qa') else ''})
for f, s in have:
    if not any(a['archetype'] == f and a['scene'] == s and a['kind'] == 'still' for a in assets): warns.append(f'{f}/{s}: no static fallback (.webp)')
man = {'theme': 'digital-v1', 'version': datetime.date.today().isoformat(), 'generated_at': datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0).isoformat(),
       'placeholder': any(a['qa'] == 'placeholder' for a in assets), 'aspect': 1, 'scenes': SCENES, 'assets': assets}
json.dump(man, open(os.path.join(ROOT, 'manifest.json'), 'w'), indent=1)
for w in warns: print('warn ', w)
for e in errors: print('ERROR', e)
print(f'{len(assets)} assets · placeholder={man["placeholder"]} · errors {len(errors)} · warnings {len(warns)}')
sys.exit(1 if errors and strict else 0)
