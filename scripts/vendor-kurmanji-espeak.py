#!/usr/bin/env python3
"""Reproduce the pinned English/Turkish/Kurmanji male eSpeak NG distribution.

Check out echogarden-project/espeak-ng-emscripten at SOURCE_COMMIT, then pass
that directory with --source-dir. No synthesis code or phoneme data changes:
only unused preload entries and their packed bytes are removed. The original
English, Turkish and Kurdish language data and male3 voice variant are retained.
"""

import argparse
import hashlib
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
SOURCE_COMMIT = "7ab07eba2d966ce45040c88d9be953e1d68640e7"
EXPECTED_INPUT = {
    "espeak-ng.js": "ba2b5f80f00a782a467c2072df2afe277124e328083ef6fb1aeed7d40205342a",
    "espeak-ng.data": "34d8d90d112acd35f6b7cdf3da16125444aeeebc4b68bee87cd55d6f7e4dd3a0",
    "COPYING": "8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903",
    "package.json": "5b7be7a296ec6722ace433271f38045f26b6086fdf298c21311939ed72ae4b49",
}
EXPECTED_OUTPUT = {
    "espeak-ng.js": "f70a6c13eb90e52b0b6af1bd523c803ab0f84f5269854952aaba9190b57807ca",
    "espeak-ng.data": "4ba0831d8a0fc4b3dc0317c228f4204255bdb0f46d439429374e0eb5f7865cd6",
}
KEEP = {
    "/usr/share/espeak-ng-data/intonations",
    "/usr/share/espeak-ng-data/ku_dict",
    "/usr/share/espeak-ng-data/en_dict",
    "/usr/share/espeak-ng-data/tr_dict",
    "/usr/share/espeak-ng-data/lang/gmw/en",
    "/usr/share/espeak-ng-data/lang/trk/tr",
    "/usr/share/espeak-ng-data/voices/!v/m3",
    "/usr/share/espeak-ng-data/lang/ira/ku",
    "/usr/share/espeak-ng-data/phondata",
    "/usr/share/espeak-ng-data/phonindex",
    "/usr/share/espeak-ng-data/phontab",
}


def metadata_span(source):
    start = source.index("loadPackage({") + len("loadPackage(")
    depth = 0
    quote = None
    escaped = False
    for index in range(start, len(source)):
        char = source[index]
        if quote:
            if escaped:
                escaped = False
            elif char == "\\":
                escaped = True
            elif char == quote:
                quote = None
        elif char in ("'", '"'):
            quote = char
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return start, index + 1
    raise ValueError("Unterminated preload metadata")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--output-dir", type=Path, default=ROOT / "vendor/espeak-ng")
    parser.add_argument("--check", action="store_true", help="Compare existing output without writing")
    args = parser.parse_args()
    inputs = {}
    for name, expected in EXPECTED_INPUT.items():
        data = (args.source_dir / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != expected:
            raise ValueError(f"Unexpected upstream {name}; use commit {SOURCE_COMMIT}")
        inputs[name] = data
    source = inputs["espeak-ng.js"].decode("utf-8")
    start, end = metadata_span(source)
    literal = re.sub(r"([{,])([A-Za-z_][A-Za-z_0-9]*):", r'\1"\2":', source[start:end])
    metadata = json.loads(literal)
    raw = inputs["espeak-ng.data"]
    if len(raw) != metadata["remote_package_size"]:
        raise ValueError("Upstream preload size mismatch")
    packed = bytearray()
    entries = []
    for entry in metadata["files"]:
        if entry["filename"] not in KEEP:
            continue
        if not 0 <= entry["start"] <= entry["end"] <= len(raw):
            raise ValueError("Invalid upstream file span")
        piece = raw[entry["start"]:entry["end"]]
        entries.append({**entry, "start": len(packed), "end": len(packed) + len(piece)})
        packed.extend(piece)
    if {entry["filename"] for entry in entries} != KEEP or len(entries) != len(KEEP):
        raise ValueError("Required English/Turkish/Kurmanji male voice data missing or duplicated")
    replacement = json.dumps({"files": entries, "remote_package_size": len(packed)}, separators=(",", ":"))
    outputs = {
        "espeak-ng.js": (source[:start] + replacement + source[end:]).encode(),
        "espeak-ng.data": bytes(packed),
        "COPYING": inputs["COPYING"],
        "package.json": inputs["package.json"],
    }
    for name, expected in EXPECTED_OUTPUT.items():
        if hashlib.sha256(outputs[name]).hexdigest() != expected:
            raise ValueError(f"Reproducibility check failed for {name}")
    if args.check:
        for name, data in outputs.items():
            if (args.output_dir / name).read_bytes() != data:
                raise ValueError(f"Output differs: {name}")
        print("Pinned English/Turkish/Kurmanji male engine reproduces byte-for-byte.")
        return
    args.output_dir.mkdir(parents=True, exist_ok=True)
    for name, data in outputs.items():
        (args.output_dir / name).write_bytes(data)
    print(f"Wrote {len(outputs)} files; runtime {len(outputs['espeak-ng.js']) + len(outputs['espeak-ng.data']):,} bytes.")


if __name__ == "__main__":
    main()
