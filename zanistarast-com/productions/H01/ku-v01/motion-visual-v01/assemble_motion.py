"""Assemble the presenter-free H01 motion trial with the existing encoded audio."""
from pathlib import Path
import argparse
import hashlib
import json
import re
import subprocess


def probe(path):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)
    ], text=True))


def packet_hashes(path):
    result = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_packets',
        '-show_data_hash', 'sha256', '-show_entries', 'packet=data_hash', '-of', 'json', str(path)
    ], text=True))
    return [p['data_hash'] for p in result['packets']]


def parse_vtt(text):
    def seconds(value):
        parts = value.split(':')
        if len(parts) not in (2, 3):
            raise ValueError('Unsupported VTT timestamp')
        total = 0.0
        for part in parts:
            total = total * 60 + float(part)
        return total
    cues = []
    for block in re.split(r'\n\s*\n', text.replace('\r', '')):
        lines = block.strip().splitlines()
        for i, line in enumerate(lines):
            if ' --> ' in line:
                start, end = line.split(' --> ')
                cues.append((seconds(start), seconds(end.split()[0]), '\n'.join(lines[i + 1:])))
                break
    return cues


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--video', required=True, type=Path)
    parser.add_argument('--existing-audio-video', required=True, type=Path)
    parser.add_argument('--english', required=True, type=Path)
    parser.add_argument('--turkish', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('--qa', required=True, type=Path)
    args = parser.parse_args()
    if args.output.exists():
        raise SystemExit('Use a new output version; the target already exists.')
    before = probe(args.video)
    stream = next(s for s in before['streams'] if s['codec_type'] == 'video')
    assert int(stream['nb_frames']) == 2100
    assert (stream['width'], stream['height'], stream['r_frame_rate']) == (1280, 720, '25/1')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-n',
        '-i', str(args.video), '-i', str(args.existing_audio_video),
        '-i', str(args.english), '-i', str(args.turkish),
        '-map', '0:v:0', '-map', '1:a:0', '-map', '2:s:0', '-map', '3:s:0',
        '-map_metadata', '-1', '-map_chapters', '-1', '-c:v', 'copy', '-c:a', 'copy',
        '-c:s', 'mov_text', '-t', '84',
        '-metadata:s:a:0', 'language=kur', '-metadata:s:a:0', 'title=Kurmancî',
        '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English',
        '-metadata:s:s:1', 'language=tur', '-metadata:s:s:1', 'title=Türkçe',
        '-disposition:s:0', 'default', '-disposition:s:1', '0',
        '-metadata', 'title=H01 Hebûn — Sunucusuz hareketli görsel deneme v01',
        '-metadata', 'comment=Animated explanatory graphics. Existing Kurmanci narration, English/Turkish subtitle drafts. No presenter or new voice.',
        '-movflags', '+faststart', str(args.output)
    ], check=True)
    after = probe(args.output)
    v = next(s for s in after['streams'] if s['codec_type'] == 'video')
    a = next(s for s in after['streams'] if s['codec_type'] == 'audio')
    subtitles = [s for s in after['streams'] if s['codec_type'] == 'subtitle']
    assert int(v['nb_frames']) == 2100 and abs(float(after['format']['duration']) - 84) < .001
    original_packets, output_packets = packet_hashes(args.existing_audio_video), packet_hashes(args.output)
    assert original_packets == output_packets, 'Encoded audio packets changed'
    subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-i', str(args.output), '-f', 'null', '-'], check=True)
    subtitle_checks = {}
    for index, language, source in [(0, 'en', args.english), (1, 'tr', args.turkish)]:
        extracted = subprocess.check_output([
            'ffmpeg', '-hide_banner', '-v', 'error', '-i', str(args.output),
            '-map', f'0:s:{index}', '-f', 'webvtt', '-'
        ], text=True)
        expected, actual = parse_vtt(source.read_text()), parse_vtt(extracted)
        assert len(expected) == len(actual) == 10
        difference = 0
        for e, x in zip(expected, actual):
            assert e[2] == x[2]
            difference = max(difference, abs(e[0] - x[0]), abs(e[1] - x[1]))
        assert difference <= .002
        subtitle_checks[language] = {'state': 'PASS', 'cueCount': 10, 'maximumTimestampDifferenceSeconds': difference}
    result = {
        'file': args.output.name, 'sha256': hashlib.sha256(args.output.read_bytes()).hexdigest(),
        'bytes': args.output.stat().st_size, 'durationSeconds': 84, 'frames': 2100,
        'dimensions': [v['width'], v['height']], 'fps': v['r_frame_rate'],
        'videoCodec': v['codec_name'], 'audioCodec': a['codec_name'],
        'audioPacketsPreserved': True, 'audioPacketCount': len(output_packets),
        'newAudioGenerated': False, 'fullDecode': 'PASS', 'subtitles': subtitle_checks,
        'subtitleMetadata': [{'language': s.get('tags', {}).get('language'), 'default': s['disposition']['default']} for s in subtitles],
        'nativePronunciationAndSemanticCaptionSync': 'PENDING', 'browserPlayback': 'UNVERIFIED_ENVIRONMENT'
    }
    args.qa.parent.mkdir(parents=True, exist_ok=True)
    args.qa.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    main()
