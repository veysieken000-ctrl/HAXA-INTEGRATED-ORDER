#!/usr/bin/env python3
"""Insert the missing 30-second B01 paragraph while retaining old master PCM."""
from pathlib import Path
import argparse
import hashlib
import json
import math
import shutil
import subprocess
import wave
import numpy as np

RATE = 48000
CHANNELS = 2
OLD_FRAMES = 84 * RATE
GAP_FRAMES = 30 * RATE
INSERT_FRAME = 1115520  # 23.24 s, inside the selected source pause.
FULL_FRAMES = 114 * RATE


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run(command):
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode:
        raise RuntimeError(result.stderr[-4000:])
    return result


def pcm(path):
    with wave.open(str(path), 'rb') as source:
        if (source.getframerate(), source.getnchannels(), source.getsampwidth()) != (RATE, CHANNELS, 2):
            raise ValueError('Expected 48 kHz stereo PCM16 WAV: ' + path.name)
        frames = source.getnframes()
        data = source.readframes(frames)
    assert len(data) == frames * 4
    return data, frames


def write_pcm(path, data):
    with wave.open(str(path), 'wb') as output:
        output.setframerate(RATE)
        output.setnchannels(CHANNELS)
        output.setsampwidth(2)
        output.writeframes(data)


def amplitude(data):
    values = np.frombuffer(data, dtype='<i2').astype(np.float64) / 32768
    peak = float(np.max(np.abs(values))) if len(values) else 0
    rms = float(np.sqrt(np.mean(values * values))) if len(values) else 0
    return {'samplePeak': peak, 'rms': rms, 'rmsDbfs': 20 * math.log10(rms) if rms else None}


def loudness(path, target=-18):
    result = run(['ffmpeg', '-hide_banner', '-nostdin', '-i', str(path), '-af',
                  f'loudnorm=I={target}:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'])
    return json.loads(result.stderr[result.stderr.rfind('{'):result.stderr.rfind('}') + 1])


def normalize(source, output, target, measured):
    options = [f'I={target}', 'TP=-1.5', 'LRA=9', 'linear=true', 'print_format=json']
    for key, field in [('measured_I', 'input_i'), ('measured_TP', 'input_tp'),
                       ('measured_LRA', 'input_lra'), ('measured_thresh', 'input_thresh'),
                       ('offset', 'target_offset')]:
        value = float(measured[field])
        if not math.isfinite(value):
            raise ValueError('Invalid loudness measurement')
        options.append(f'{key}={value}')
    result = run(['ffmpeg', '-hide_banner', '-nostdin', '-n', '-i', str(source), '-af',
                  'loudnorm=' + ':'.join(options), '-ar', str(RATE), '-ac', '2',
                  '-c:a', 'pcm_s16le', str(output)])
    return json.loads(result.stderr[result.stderr.rfind('{'):result.stderr.rfind('}') + 1])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', required=True, type=Path)
    parser.add_argument('--locale', required=True, choices=['tr', 'en', 'ku'])
    parser.add_argument('--output-root', required=True, type=Path)
    args = parser.parse_args()
    manifest = json.loads(args.manifest.read_text())
    entry = manifest.get('locales', manifest)[args.locale]

    def resolve(value):
        path = Path(value)
        return (path if path.is_absolute() else args.manifest.parent / path).resolve()

    master, gap, state = [resolve(entry[key]) for key in ['master', 'gapWav', 'gapDat']]
    for path in [master, gap, state]:
        if not path.is_file():
            raise FileNotFoundError(path.name)
    originals = {key: sha(path) for key, path in [('master', master), ('gapWav', gap), ('gapDat', state)]}
    output = args.output_root.resolve() / args.locale
    if output.exists() and any(output.iterdir()):
        raise FileExistsError('Preserve prior output; select a fresh output root')
    backup = output / 'originals'
    backup.mkdir(parents=True, exist_ok=True)
    for source, name in [(gap, 'gap.wav'), (state, 'gap.dat')]:
        shutil.copyfile(source, backup / name)
        assert sha(source) == sha(backup / name)

    decoder_padding = {'framesRemoved': 0, 'reason': 'No decoder padding removed'}
    if master.suffix.lower() == '.wav':
        master_pcm_path = master
        old_data, old_frames = pcm(master)
    else:
        decoded = output / 'source-decoded.wav'
        run(['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', '-n', '-i', str(master),
             '-ar', str(RATE), '-ac', '2', '-c:a', 'pcm_s16le', str(decoded)])
        old_data, old_frames = pcm(decoded)
        if old_frames != OLD_FRAMES:
            extra = old_frames - OLD_FRAMES
            if not 0 < extra <= 1024:
                raise ValueError(f'Original AAC decodes to {old_frames} frames, expected {OLD_FRAMES}')
            trailing = amplitude(old_data[OLD_FRAMES * 4:])
            if trailing['rms'] >= .001 or trailing['samplePeak'] >= .005:
                raise ValueError('Decoder tail is not quiet padding; no automatic trim')
            old_data = old_data[:OLD_FRAMES * 4]
            decoder_padding = {'framesRemoved': extra, 'quietTailMetrics': trailing,
                               'reason': 'At most one AAC frame beyond exact 84-second container; quiet decoder padding only'}
        master_pcm_path = output / 'source-master.wav'
        write_pcm(master_pcm_path, old_data)
    if len(old_data) != OLD_FRAMES * 4:
        raise ValueError('Original master must be exactly 84 seconds')
    gap_data, gap_frames = pcm(backup / 'gap.wav')
    if gap_frames != GAP_FRAMES:
        raise ValueError('The new paragraph must be exactly 30 seconds; do not trim or pad it')

    old_loudness = loudness(master_pcm_path)
    target = float(old_loudness['input_i'])
    if not math.isfinite(target) or not -70 <= target <= -5:
        raise ValueError('Original integrated loudness is not a valid normalization target')
    gap_measure = loudness(backup / 'gap.wav', target)
    normalized = output / 'gap-normalised.wav'
    normalization = normalize(backup / 'gap.wav', normalized, target, gap_measure)
    new_data, new_frames = pcm(normalized)
    if new_frames != GAP_FRAMES:
        raise ValueError('Normalization changed the new paragraph duration')

    cut = INSERT_FRAME * 4
    joined = old_data[:cut] + new_data + old_data[cut:]
    if len(joined) != FULL_FRAMES * 4:
        raise ValueError('Full B01 must be exactly 114 seconds')
    wav = output / 'b01-full.wav'
    write_pcm(wav, joined)
    checked, frame_count = pcm(wav)
    assert checked[:cut] == old_data[:cut]
    assert checked[cut + GAP_FRAMES * 4:] == old_data[cut:]
    assert frame_count == FULL_FRAMES
    m4a = output / 'b01-full.m4a'
    run(['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', '-n', '-i', str(wav),
         '-c:a', 'aac', '-b:a', '192k', '-ar', str(RATE), '-ac', '2', '-movflags', '+faststart', str(m4a)])
    run(['ffmpeg', '-hide_banner', '-nostdin', '-v', 'error', '-i', str(m4a), '-f', 'null', '-'])
    boundaries = []
    edge = int(.05 * RATE) * 4
    for seconds in [23.24, 53.24]:
        position = round(seconds * RATE) * 4
        left, right = joined[position - edge:position], joined[position:position + edge]
        a, b = np.frombuffer(left[-4:], dtype='<i2'), np.frombuffer(right[:4], dtype='<i2')
        boundaries.append({'timeSeconds': seconds, 'windowEachSideSeconds': .05,
                           'left': amplitude(left), 'right': amplitude(right),
                           'maxChannelSampleJump': float(np.max(np.abs(a.astype(float) - b))) / 32768,
                           'scope': 'Signal-only metric, not an auditory or word-boundary approval'})
    for key, path in [('master', master), ('gapWav', gap), ('gapDat', state)]:
        assert sha(path) == originals[key], 'An original changed'
    report = {
        'locale': args.locale, 'sourceId': 'H01', 'sourceVersion': 'v15-r01', 'chapterId': 'B01',
        'state': 'TECHNICAL_AUDIO_ASSEMBLY_COMPLETE', 'durationSeconds': 114,
        'sampleRate': RATE, 'channels': CHANNELS, 'frames': frame_count,
        'insertionSeconds': 23.24, 'addedParagraphSeconds': 30,
        'sourceMasterSha256': originals['master'], 'sourceOriginalsUnchanged': True,
        'gapOriginals': {'wav': {'sha256': originals['gapWav'], 'bytes': gap.stat().st_size},
                         'dat': {'sha256': originals['gapDat'], 'bytes': state.stat().st_size}},
        'sourcePrefixPcmIdentical': True, 'sourceSuffixPcmIdentical': True,
        'sourceSpeechRegenerated': False, 'tempoChangedInAudio': False, 'pitchChangedInAudio': False,
        'fadesOrCrossfadesAdded': False, 'decoderPadding': decoder_padding,
        'oldMasterLoudness': old_loudness, 'gapTargetIntegratedLufs': target,
        'gapFirstPass': gap_measure, 'gapSecondPass': normalization,
        'assembledLoudness': loudness(wav), 'boundaryMetrics': boundaries,
        'wav': {'file': wav.name, 'sha256': sha(wav), 'bytes': wav.stat().st_size},
        'aac': {'file': m4a.name, 'sha256': sha(m4a), 'bytes': m4a.stat().st_size, 'fullDecode': 'PASS'},
        'listeningPerformed': False, 'pronunciationReview': 'PENDING',
        'generatedSpeechContentReview': 'PENDING_AUDIO_INPUT_UNAVAILABLE',
        'semanticSynchronizationReview': 'PENDING', 'finalAuthorAcceptance': 'PENDING',
    }
    (output / 'assembly-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'locale': args.locale, 'wav': str(wav), 'aac': str(m4a), 'durationSeconds': 114,
                      'oldPrefixAndSuffixPcmIdentical': True, 'fullDecode': 'PASS'}), flush=True)


if __name__ == '__main__':
    main()
