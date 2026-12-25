"""Create subtitle-free H01 v02 containers without changing video/audio packets."""
from pathlib import Path
import argparse
import concurrent.futures
import hashlib
import json
import struct
import subprocess


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def probe(path):
    return json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)
    ], text=True))


def packets(path, stream):
    data = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', stream, '-show_packets',
        '-show_data_hash', 'sha256', '-show_entries', 'packet=data_hash',
        '-of', 'json', str(path)
    ], text=True))
    return [row['data_hash'] for row in data['packets']]


def boxes(path):
    data = path.read_bytes()
    found = []
    offset = 0
    while offset + 8 <= len(data):
        size, kind = struct.unpack('>I4s', data[offset:offset + 8])
        if size == 1:
            size = struct.unpack('>Q', data[offset + 8:offset + 16])[0]
        if size == 0:
            size = len(data) - offset
        if size < 8:
            raise ValueError('Invalid MP4 box')
        found.append(kind.decode('ascii'))
        offset += size
    return found


def create(locale, source_root, output_root, expected):
    source = source_root / expected['video']['path']
    assert digest(source) == expected['video']['sha256'], 'Source changed'
    target_dir = output_root / locale
    target_dir.mkdir(parents=True, exist_ok=True)
    target = target_dir / f'H01-Hebun-{locale}-v02.mp4'
    if target.exists():
        raise FileExistsError('Preserve existing output; choose a fresh output directory')
    subprocess.run([
        'ffmpeg', '-hide_banner', '-v', 'error', '-n', '-i', str(source),
        '-map', '0:v:0', '-map', '0:a:0', '-c', 'copy', '-sn',
        '-map_metadata', '0', '-movflags', '+faststart', str(target)
    ], check=True)
    info = probe(target)
    assert [s['codec_type'] for s in info['streams']] == ['video', 'audio']
    video, audio = info['streams']
    assert (video['width'], video['height'], video['r_frame_rate'], int(video['nb_frames'])) == (1280, 720, '25/1', 2100)
    assert abs(float(info['format']['duration']) - 84) < .001
    checked = {}
    for selector in ['v:0', 'a:0']:
        before, after = packets(source, selector), packets(target, selector)
        assert before == after, 'Audio/video packets changed'
        checked[selector] = {'count': len(after), 'identicalToSource': True}
    top_boxes = boxes(target)
    assert top_boxes.index('moov') < top_boxes.index('mdat')
    subprocess.run(['ffmpeg', '-hide_banner', '-v', 'error', '-i', str(target), '-f', 'null', '-'], check=True)
    for name in ['poster.webp', 'captions.json']:
        data = (source_root / locale / name).read_bytes()
        (target_dir / name).write_bytes(data)
    assert not list(target_dir.glob('*.vtt'))
    return locale, {
        'video': {'path': f'{locale}/{target.name}', 'bytes': target.stat().st_size, 'sha256': digest(target)},
        'sourceVideo': expected['video'], 'durationSeconds': 84,
        'graphicsLanguage': locale, 'narrationLanguage': locale,
        'audioStreamLanguage': audio.get('tags', {}).get('language'),
        'subtitleStreamCount': 0, 'subtitleFilesPublished': False,
        'packetIdentity': checked, 'fullDecode': 'PASS', 'fastStart': True,
        'defaultPlaybackRate': 1.25, 'preservePitchInPlayer': True,
        'playbackSecondsAtDefaultRate': 67.2,
        'audioOrVideoReencoded': False, 'volumeGainApplied': False,
        'files': [{'path': f'{locale}/{p.name}', 'bytes': p.stat().st_size, 'sha256': digest(p)} for p in sorted(target_dir.iterdir())],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source-root', required=True, type=Path)
    parser.add_argument('--output-root', required=True, type=Path)
    args = parser.parse_args()
    previous = json.loads((args.source_root / 'delivery-manifest.json').read_text())
    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        results = dict(pool.map(lambda locale: create(locale, args.source_root, args.output_root, previous['locales'][locale]), ['tr', 'en', 'ku']))
    manifest = {
        'schemaVersion': 1, 'sourceId': 'H01', 'sourceVersion': 'v15-r01',
        'representationVersion': 'subtitle-free-v02', 'state': 'OWNER_REVIEW_CANDIDATES',
        'subtitleUi': False, 'customFullscreenButton': False,
        'fullscreenControls': 'NATIVE_VIDEO_CONTROLS', 'defaultPlaybackRate': 1.25,
        'pitchPreservation': True, 'locales': results,
        'contentCatalogAdmission': False, 'narrationPronunciationAndSemanticSync': 'PENDING_REVIEW',
        'browserPlayback': 'UNVERIFIED_ENVIRONMENT',
    }
    (args.output_root / 'technical-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'locales': list(results), 'subtitleStreamCount': 0, 'packetIdentity': 'PASS', 'assetCount': sum(len(v['files']) for v in results.values())}))


if __name__ == '__main__':
    main()
