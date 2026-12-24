"""Time two existing presenter stills with the existing KU WAV and EN/TR cues.

This assembles a review video. It does not generate faces, speech, music,
moving performance or lip sync. Private media paths are command-line inputs.
"""
from pathlib import Path
import argparse
import hashlib
import json
import subprocess


def file_sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def filter_path(path):
    return str(path.resolve()).replace('\\', '\\\\').replace(':', '\\:').replace("'", "\\'")


def main():
    parser = argparse.ArgumentParser()
    for name in ['p01', 'p02', 'audio', 'english', 'turkish', 'output']:
        parser.add_argument('--' + name, required=True, type=Path)
    parser.add_argument('--font', type=Path, default=Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
    parser.add_argument('--crf', type=int, default=23)
    args = parser.parse_args()
    source = Path(__file__).resolve().parent
    manifest = json.loads((source / 'shot-list.json').read_text(encoding='utf-8'))
    inputs = [args.p01, args.p02, args.audio, args.english, args.turkish]
    expected = [
        manifest['shots'][0]['sourceSha256'], manifest['shots'][1]['sourceSha256'],
        manifest['audio']['sourceSha256'], manifest['captions'][0]['sourceSha256'],
        manifest['captions'][1]['sourceSha256'],
    ]
    for path, digest in zip(inputs, expected):
        if not path.is_file() or file_sha256(path) != digest:
            raise SystemExit('Required source identity mismatch: ' + path.name)
    if not args.font.is_file():
        raise SystemExit('Font is unavailable.')
    if args.output.exists():
        raise SystemExit('Output already exists; use a new review version.')
    probe = json.loads(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', str(args.audio)
    ], text=True))
    if abs(float(probe['format']['duration']) - 84.0) > 0.001:
        raise SystemExit('Expected the unchanged 84-second KU recording.')
    args.output.parent.mkdir(parents=True, exist_ok=True)

    graph = ''
    for index, frames in enumerate([1094, 1006]):
        graph += (
            f'[{index}:v]trim=end_frame={frames},setpts=PTS-STARTPTS,'
            'scale=1280:612:force_original_aspect_ratio=decrease:force_divisible_by=2,'
            'setsar=1,pad=1280:612:(ow-iw)/2:(oh-ih)/2:color=0x173b40,'
            f'pad=1280:720:0:108:color=0x173b40[shot{index}];'
        )
    graph += '[shot0][shot1]concat=n=2:v=1:a=0,settb=1/25,setpts=N/(25*TB)'
    for name, y, size, color in [
        ('title.txt', 10, 27, 'white'),
        ('source.txt', 45, 25, 'white'),
        ('context.txt', 78, 20, '0xc8ded7'),
    ]:
        graph += (
            f",drawtext=fontfile='{filter_path(args.font)}':"
            f"textfile='{filter_path(source / name)}':"
            f'x=22:y={y}:fontsize={size}:fontcolor={color}'
        )
    graph += ',format=yuv420p[video]'

    command = [
        'ffmpeg', '-hide_banner', '-loglevel', 'warning', '-stats', '-stats_period', '5',
        '-nostdin', '-n', '-filter_complex_threads', '1',
        '-loop', '1', '-framerate', '25', '-i', str(args.p01),
        '-loop', '1', '-framerate', '25', '-i', str(args.p02),
        '-i', str(args.audio), '-i', str(args.english), '-i', str(args.turkish),
        '-filter_complex', graph, '-map', '[video]', '-map', '2:a:0',
        '-map', '3:s:0', '-map', '4:s:0', '-t', '84',
        '-r', '25', '-fps_mode', 'cfr', '-frames:v', '2100',
        '-c:v', 'libx264', '-preset', 'fast', '-tune', 'stillimage',
        '-crf', str(args.crf), '-threads', '2', '-g', '75', '-keyint_min', '75',
        '-sc_threshold', '0', '-force_key_frames', '43.76',
        '-profile:v', 'high', '-level:v', '4.0', '-video_track_timescale', '25000',
        '-c:a', 'aac', '-b:a', '160k', '-c:s', 'mov_text',
        '-metadata:s:a:0', 'language=kur', '-metadata:s:a:0', 'title=Kurmancî',
        '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English',
        '-metadata:s:s:1', 'language=tur', '-metadata:s:s:1', 'title=Türkçe',
        '-disposition:s:0', 'default', '-disposition:s:1', '0',
        '-metadata', 'title=H01 Hebûn — 84 second presenter still cut v01',
        '-metadata', 'comment=Review candidate. Existing fictional presenter '
        'photographs and existing Kurmanci narration. Newroza Kawa design vision. '
        'No moving performance or lip sync; final author approval pending.',
        '-movflags', '+faststart', str(args.output),
    ]
    subprocess.run(command, check=True)


if __name__ == '__main__':
    main()
