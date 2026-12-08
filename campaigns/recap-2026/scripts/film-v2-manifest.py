#!/usr/bin/env python3
"""Write public/film-v2/manifest.json from the files that really exist (both encodes must have a clip for it to be listed).
Run after adding or re-encoding clips:  python3 scripts/film-v2-manifest.py
A missing morph (e.g. poster__next) is simply not listed, and the player crossfades there instead."""
import json, os, subprocess
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'film-v2')
ORDER = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'efficiency', 'dna', 'poster', 'next']
VARIANTS = {v: int(v) for v in os.environ.get('FILM_VARIANTS', '60,24').split(',')}

def have(f):
    return all(os.path.exists(os.path.join(ROOT, v, f)) for v in VARIANTS)

def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,nb_frames,r_frame_rate',
                          '-of', 'json', path], capture_output=True, text=True, check=True).stdout
    return json.loads(out)['streams'][0]

loops = {n: f'{n}.mp4' for n in ORDER if have(f'{n}.mp4')}
trans = {}
for a, b in zip(ORDER, ORDER[1:]):
    for k in (f'{a}__{b}', f'{b}__{a}'):
        if have(f'{k}.mp4'):
            trans[k] = f'{k}.mp4'
reveal = {'genesis': 'genesis_reveal.mp4'} if have('genesis_reveal.mp4') else {}
stills = {n: f'stills/{n}.jpg' for n in ORDER if os.path.exists(os.path.join(ROOT, 'stills', f'{n}.jpg'))}
variants = {}
for v, fps in VARIANTS.items():
    s = probe(os.path.join(ROOT, v, 'genesis.mp4'))
    variants[v] = {'dir': f'{v}/', 'fps': fps, 'size': int(s['width'])}
missing = [f'{a}__{b}' for a, b in zip(ORDER, ORDER[1:]) if f'{a}__{b}' not in trans]
m = {'version': 2, 'source': 'film-src/handoff-v2 (Kling, motion candidate)', 'aspect': 1, 'order': ORDER, 'variants': variants,
     'reveal': reveal, 'loops': loops, 'transitions': trans, 'stills': stills, 'missing': missing}
json.dump(m, open(os.path.join(ROOT, 'manifest.json'), 'w'), indent=2)
print(f'loops {len(loops)}, transitions {len(trans)}, missing {missing}')
