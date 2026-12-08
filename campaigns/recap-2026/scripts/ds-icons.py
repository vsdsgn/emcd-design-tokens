#!/usr/bin/env python3
"""Generate src/player/dsIcons.ts from the EMCD DS 2.0 icon set (../../icons/svg). Run after icons change: python3 scripts/ds-icons.py"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', 'icons', 'svg')
NAMES = {'close': 'close', 'chevronLeft': 'chevron-left', 'arrowRight': 'arrow-right', 'play': 'play', 'pause': 'pause', 'skipForward': 'skip-forward'}
out = ["// EMCD DS 2.0 icons, generated from icons/svg/*.svg by scripts/ds-icons.py. Do not edit by hand.", "export const DS_ICON = {"]
for key, name in NAMES.items():
    svg = open(os.path.join(SRC, f'{name}.svg')).read().strip()
    svg = svg.replace('<svg class="ds-icon"', '<svg class="ds-icon" aria-hidden="true"').replace(' xmlns="http://www.w3.org/2000/svg"', '').replace('\n', '')
    out.append(f"  {key}: {svg!r},")
out.append("};\n")
open(os.path.join(HERE, '..', 'src', 'player', 'dsIcons.ts'), 'w').write('\n'.join(out))
print('dsIcons.ts:', ', '.join(NAMES))
