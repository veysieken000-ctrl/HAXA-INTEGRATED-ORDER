#!/usr/bin/env python3
"""Connect the shared reader to every current catalogue full-text page."""
import argparse
import json
import posixpath
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ('css/read-aloud.css', 'js/read-aloud.js')
ASSET_VERSION = '20261223-4'


def integrate(path, source):
    prefix = posixpath.relpath('.', posixpath.dirname(path))
    tags = []
    for asset in ASSETS:
        url = prefix + '/' + asset + '?v=' + ASSET_VERSION
        pattern = r'((?:href|src)=[\"\x27])[^\"\x27]*' + re.escape(asset) + r'(?:\?[^\"\x27]*)?([\"\x27])'
        if re.search(pattern, source):
            source = re.sub(pattern, lambda match: match.group(1) + url + match.group(2), source)
            continue
        if asset.endswith('.css'):
            tags.append(f'<link rel="stylesheet" href="{url}" media="screen">')
        else:
            tags.append(f'<script src="{url}" defer></script>')
    if not tags:
        return source
    if len(re.findall(r'</head\s*>', source, re.I)) != 1:
        raise ValueError(f'Expected one HTML head: {path}')
    return re.sub(r'</head\s*>', '\n'.join(tags) + '\n</head>', source, count=1, flags=re.I)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    catalogue = json.loads((ROOT / 'publication-catalog.json').read_text())
    pages = [entry for article in catalogue['articles'] for entry in article['full_text']]
    missing = []
    changed = 0
    for entry in pages:
        path = entry['path']
        target = ROOT / path
        source = target.read_text()
        result = integrate(path, source)
        if source != result:
            if args.check:
                missing.append(path)
            else:
                target.write_text(result)
                changed += 1
        for asset in ASSETS:
            if not (ROOT / asset).is_file():
                raise ValueError(f'Missing shared asset: {asset}')
    if missing:
        raise SystemExit('Read-aloud integration missing:\n' + '\n'.join(missing))
    print(f'PASS: {len(pages)} current reading pages across {len(catalogue["articles"])} articles; {changed} updated.')


if __name__ == '__main__':
    main()
