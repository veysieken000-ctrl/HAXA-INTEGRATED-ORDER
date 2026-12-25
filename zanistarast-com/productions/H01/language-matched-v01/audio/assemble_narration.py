#!/usr/bin/env python3
"""Back up four narration pairs, normalise copies and concatenate exact PCM frames."""
from pathlib import Path
from array import array
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import sys
import wave

TARGET = {"I": -18, "TP": -1.5, "LRA": 9}
EXPECTED_SECONDS = [23.3, 20.1, 21.8, 18.8]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(args):
    result = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if result.returncode:
        raise RuntimeError(result.stderr[-4000:])
    return result


def db(value):
    return round(20 * math.log10(value), 6) if value > 0 else None


def amplitude_metrics(samples):
    count = len(samples)
    peak = max((abs(x) for x in samples), default=0) / 32768
    rms = math.sqrt(sum(x * x for x in samples) / count) / 32768 if count else 0
    return {"rms": round(rms, 9), "rmsDbfs": db(rms), "samplePeak": round(peak, 9), "samplePeakDbfs": db(peak)}


def pcm(path):
    with wave.open(str(path), "rb") as reader:
        info = {"sampleRate": reader.getframerate(), "channels": reader.getnchannels(), "sampleWidthBytes": reader.getsampwidth(), "frames": reader.getnframes()}
        if (info["sampleRate"], info["channels"], info["sampleWidthBytes"]) != (48000, 2, 2):
            raise ValueError("Expected 48 kHz stereo PCM16: " + path.name)
        samples = array("h", reader.readframes(info["frames"]))
    if sys.byteorder != "little":
        samples.byteswap()
    info["durationSeconds"] = info["frames"] / info["sampleRate"]
    return info, samples


def wave_metrics(path):
    info, samples = pcm(path)
    edge = int(info["sampleRate"] * .05) * info["channels"]
    return {**info, **amplitude_metrics(samples), "boundaryWindows": {"windowSeconds": .05, "first": amplitude_metrics(samples[:edge]), "last": amplitude_metrics(samples[-edge:])}, "sha256": digest(path), "bytes": path.stat().st_size}


def loudness(path):
    result = run(["ffmpeg", "-hide_banner", "-nostdin", "-i", str(path), "-af", "loudnorm=I=-18:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"])
    start, end = result.stderr.rfind("{"), result.stderr.rfind("}")
    if start < 0 or end < start:
        raise RuntimeError("No loudness measurement returned")
    return json.loads(result.stderr[start:end + 1])


def normalise(source, output, measured):
    fields = {"measured_I": "input_i", "measured_TP": "input_tp", "measured_LRA": "input_lra", "measured_thresh": "input_thresh", "offset": "target_offset"}
    options = ["I=-18", "TP=-1.5", "LRA=9", "linear=true", "print_format=json"]
    for option, field in fields.items():
        value = float(measured[field])
        if not math.isfinite(value):
            raise ValueError("Non-finite loudness measurement")
        options.append(f"{option}={value}")
    result = run(["ffmpeg", "-hide_banner", "-nostdin", "-n", "-i", str(source), "-af", "loudnorm=" + ":".join(options), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(output)])
    start, end = result.stderr.rfind("{"), result.stderr.rfind("}")
    return json.loads(result.stderr[start:end + 1])


def concatenate(paths, output):
    total = 0
    with wave.open(str(output), "wb") as writer:
        writer.setnchannels(2)
        writer.setsampwidth(2)
        writer.setframerate(48000)
        for path in paths:
            with wave.open(str(path), "rb") as reader:
                total += reader.getnframes()
                while True:
                    block = reader.readframes(65536)
                    if not block:
                        break
                    writer.writeframesraw(block)
    if total != 84 * 48000:
        raise ValueError("Narration is not exactly 84 seconds")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--language", choices=["en", "tr"], required=True)
    parser.add_argument("--output-root", type=Path, default=Path(__file__).parent)
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    parts = manifest.get("parts", [])
    if len(parts) != 4:
        raise ValueError("Exactly four WAV/DAT pairs are required")
    inputs = []
    for part, seconds in zip(parts, EXPECTED_SECONDS):
        pair = {}
        for extension in ["wav", "dat"]:
            path = Path(part[extension])
            path = path if path.is_absolute() else args.manifest.parent / path
            path = path.resolve()
            if not path.is_file():
                raise FileNotFoundError("Missing input " + extension)
            pair[extension] = path
        info, _ = pcm(pair["wav"])
        if info["frames"] != round(seconds * 48000):
            raise ValueError("Input section duration differs from the exact reference")
        inputs.append(pair)
    target = args.output_root.resolve() / args.language
    if target.exists() and any(target.iterdir()):
        raise FileExistsError("Preserve existing output; use an empty output root or a new version")
    originals, normalised = target / "originals", target / "normalised"
    originals.mkdir(parents=True, exist_ok=True)
    normalised.mkdir(parents=True, exist_ok=True)
    report = {"language": args.language, "state": "TECHNICAL_NORMALISATION_COMPLETE", "target": TARGET, "method": "FFmpeg loudnorm two-pass per part, followed by exact PCM concatenation", "sourceOverwrite": False, "tempoChanged": False, "pitchChanged": False, "crossfadeAdded": False, "listeningPerformed": False, "speechContentReview": "PENDING_AUDIO_INSPECTION_UNAVAILABLE", "pronunciationReview": "PENDING", "semanticCueSyncReview": "PENDING", "parts": []}
    outputs = []
    for index, (pair, seconds) in enumerate(zip(inputs, EXPECTED_SECONDS), 1):
        print(f"[{args.language}] normalising part {index}/4", flush=True)
        backups = {}
        for extension in ["wav", "dat"]:
            backup = originals / f"part-{index:02d}.{extension}"
            shutil.copyfile(pair[extension], backup)
            if digest(pair[extension]) != digest(backup):
                raise ValueError("Backup bytes differ")
            backups[extension] = {"file": str(backup.relative_to(target)), "sha256": digest(backup), "bytes": backup.stat().st_size}
        before = wave_metrics(originals / f"part-{index:02d}.wav")
        measured = loudness(originals / f"part-{index:02d}.wav")
        output = normalised / f"part-{index:02d}.wav"
        applied = normalise(originals / f"part-{index:02d}.wav", output, measured)
        after = wave_metrics(output)
        if after["frames"] != before["frames"]:
            raise ValueError("Normalisation changed section frame count")
        outputs.append(output)
        report["parts"].append({"id": f"P{index:02d}", "durationSeconds": seconds, "originalBackup": backups, "before": before, "firstPassLoudnorm": measured, "secondPassLoudnorm": applied, "normalisedFile": str(output.relative_to(target)), "after": after})
    output = target / "narration.wav"
    concatenate(outputs, output)
    run(["ffmpeg", "-hide_banner", "-nostdin", "-v", "error", "-i", str(output), "-f", "null", "-"])
    report["output"] = {"file": "narration.wav", **wave_metrics(output), "fullDecode": "PASS", "loudness": loudness(output)}
    _, samples = pcm(output)
    report["boundaryQuietMetrics"] = []
    for seconds in [23.3, 43.4, 65.2]:
        position, edge = round(seconds * 48000) * 2, round(.05 * 48000) * 2
        left, right = amplitude_metrics(samples[position - edge:position]), amplitude_metrics(samples[position:position + edge])
        jump = max(abs(samples[position + channel] - samples[position - 2 + channel]) for channel in [0, 1]) / 32768
        report["boundaryQuietMetrics"].append({"timeSeconds": seconds, "windowSecondsEachSide": .05, "left": left, "right": right, "maximumChannelSampleJump": round(jump, 9), "sampleJumpDbfs": db(jump), "bothWindowsBelowMinus40Dbfs": left["rms"] < .01 and right["rms"] < .01, "interpretation": "Signal-only splice metric; no listening or word-boundary approval"})
    for pair, item in zip(inputs, report["parts"]):
        for extension in ["wav", "dat"]:
            if digest(pair[extension]) != item["originalBackup"][extension]["sha256"]:
                raise ValueError("An original changed during processing")
    report["originalsVerifiedUnchanged"] = True
    report["originalPairCount"] = 4
    report["measurementScope"] = "PCM duration, sample peak/RMS, R128/loudnorm values, decode and splice signal checks only"
    report_path = target / "measurements.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"language": args.language, "output": str(output), "report": str(report_path), "durationSeconds": report["output"]["durationSeconds"], "sha256": report["output"]["sha256"], "originalsVerifiedUnchanged": True}))


if __name__ == "__main__":
    main()
