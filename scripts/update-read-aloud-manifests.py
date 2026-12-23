#!/usr/bin/env python3
"""Refresh current reading-page metadata after a presentation-only change.

Only existing bytes/sha256/git_blob fields for catalogue reading pages, their
PUBLICATION.json dependencies, and existing checksum lines are changed. Pinned
publication receipts and manuscript/download records are never rewritten.
"""

import argparse
import hashlib
import json
from pathlib import Path
import re


ROOT = Path(__file__).resolve().parents[1]
DECODER = json.JSONDecoder()


def skip_space(text, index):
    while index < len(text) and text[index].isspace():
        index += 1
    return index


def object_spans(text):
    """Find JSON object spans while respecting escaped string contents."""
    stack = []
    index = 0
    while index < len(text):
        char = text[index]
        if char == '"':
            _, index = DECODER.raw_decode(text, index)
            continue
        if char == "{":
            stack.append(index)
        elif char == "}":
            yield stack.pop(), index + 1
        index += 1


def members(text, start):
    """Return direct object values and source spans without reformatting JSON."""
    values = {}
    index = skip_space(text, start + 1)
    while text[index] != "}":
        key, index = DECODER.raw_decode(text, index)
        index = skip_space(text, index)
        if text[index] != ":":
            raise ValueError("Invalid JSON object member")
        index = skip_space(text, index + 1)
        value_start = index
        value, index = DECODER.raw_decode(text, index)
        values[key] = (value, value_start, index)
        index = skip_space(text, index)
        if text[index] == ",":
            index = skip_space(text, index + 1)
        else:
            break
    return values


def fingerprints(data):
    blob_header = f"blob {len(data)}\0".encode()
    return {
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "git_blob": hashlib.sha1(blob_header + data).hexdigest(),
    }


def rewrite_records(text, base, targets, prepared):
    replacements = []
    for start, _ in object_spans(text):
        fields = members(text, start)
        candidate = fields.get("path", fields.get("file"))
        if not candidate or not isinstance(candidate[0], str):
            continue
        name = candidate[0]
        path = Path(name)
        if path not in targets:
            path = base / path
        if path not in targets:
            continue
        data = prepared.get(path)
        if data is None:
            data = (ROOT / path).read_bytes()
        for key, expected in fingerprints(data).items():
            if key in fields and fields[key][0] != expected:
                _, value_start, value_end = fields[key]
                replacements.append((value_start, value_end, json.dumps(expected)))
    for start, end, replacement in sorted(replacements, reverse=True):
        text = text[:start] + replacement + text[end:]
    return text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale metadata without writing")
    args = parser.parse_args()
    catalogue = json.loads((ROOT / "publication-catalog.json").read_text())
    readings = {Path(item["path"]) for article in catalogue["articles"] for item in article.get("full_text", [])}
    directories = sorted({path.parent for path in readings})
    publications = {base / "PUBLICATION.json" for base in directories if (ROOT / base / "PUBLICATION.json").exists()}
    manifests = {base / "FILE-MANIFEST.json" for base in directories if (ROOT / base / "FILE-MANIFEST.json").exists()}
    prepared = {}
    originals = {}

    # PUBLICATION records may be hashed by FILE-MANIFEST, so stage them first.
    for filename in ("PUBLICATION.json", "FILE-MANIFEST.json"):
        for base in directories:
            path = base / filename
            if not (ROOT / path).exists():
                continue
            original = (ROOT / path).read_bytes().decode("utf-8")
            targets = set(readings)
            if filename == "FILE-MANIFEST.json":
                targets.update(publications)
            rewritten = rewrite_records(original, base, targets, prepared)
            if rewritten != original:
                originals[path] = original.encode()
                prepared[path] = rewritten.encode()

    # Update existing entries only; retain ordering, whitespace and all other sums.
    checksum_targets = readings | publications | manifests
    for base in directories:
        path = base / "SHA256SUMS"
        if not (ROOT / path).exists():
            continue
        original = (ROOT / path).read_bytes().decode("utf-8")
        lines = []
        for line in original.splitlines(keepends=True):
            match = re.match(r"^([0-9a-f]{64})([ \t]+\*?)([^\r\n]+)(\r?\n)?$", line)
            if match:
                target = base / match.group(3)
                if target in checksum_targets:
                    data = prepared.get(target)
                    if data is None:
                        data = (ROOT / target).read_bytes()
                    line = hashlib.sha256(data).hexdigest() + match.group(2) + match.group(3) + (match.group(4) or "")
            lines.append(line)
        rewritten = "".join(lines)
        if rewritten != original:
            originals[path] = original.encode()
            prepared[path] = rewritten.encode()

    if args.check:
        if prepared:
            print("Stale reading-page metadata:")
            for path in sorted(prepared):
                print(path)
            return 1
        print(f"Reading metadata consistent for {len(readings)} catalogue pages.")
        return 0

    for path, data in prepared.items():
        if (ROOT / path).read_bytes() != originals[path]:
            raise RuntimeError(f"Concurrent change: {path}")
    for path, data in prepared.items():
        (ROOT / path).write_bytes(data)
    counts = {filename: sum(path.name == filename for path in prepared) for filename in ("PUBLICATION.json", "FILE-MANIFEST.json", "SHA256SUMS")}
    print(f"Updated reading metadata for {len(readings)} catalogue pages: {counts}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
