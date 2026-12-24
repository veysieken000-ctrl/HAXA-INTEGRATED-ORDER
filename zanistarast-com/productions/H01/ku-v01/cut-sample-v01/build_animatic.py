"""Assemble existing H01 still, Sound WAV and EN/TR captions into a review cut.

No speech or image generation occurs here. Private source paths are CLI inputs.
"""
from pathlib import Path
import argparse
import subprocess


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--image', required=True, type=Path)
    parser.add_argument('--audio', required=True, type=Path)
    parser.add_argument('--english', required=True, type=Path)
    parser.add_argument('--turkish', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    for path in [args.image, args.audio, args.english, args.turkish]:
        if not path.is_file():
            raise SystemExit('Required source file missing: ' + path.name)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.output.exists():
        raise SystemExit('Output already exists; use a new review version.')
    source = Path(__file__).parent
    credits = [
        ('title.txt', 'Hebûn · Kurmancî ses · Kurgu denemesi'),
        ('source.txt', 'Veysi Eken · H01 v15-r01 · §§1–3.2'),
        ('context.txt', 'Newroza Kawa tasarım vizyonu · Açıklayıcı canlandırma'),
    ]
    for name, text in credits:
        (source / name).write_text(text, encoding='utf-8')
    font = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    graph = (
        '[0:v]scale=2560:1440:force_original_aspect_ratio=increase,'
        'crop=2560:1440,split=2[wide][close];'
        "[wide]zoompan=z='1+0.025*on/1093':x='iw/2-iw/zoom/2':"
        "y='ih/2-ih/zoom/2':d=1094:s=1280x720:fps=25[wideout];"
        "[close]zoompan=z='1.12+0.02*on/1005':x='iw/2-iw/zoom/2':"
        "y='ih/2-ih/zoom/2':d=1006:s=1280x720:fps=25[closeout];"
        '[wideout][closeout]concat=n=2:v=1:a=0,settb=1/25,setpts=N/(25*TB),'
        'fade=t=in:st=0:d=0.25,fade=t=out:st=83.5:d=0.5,'
        'drawbox=x=0:y=0:w=iw:h=108:color=0x173b40@0.87:t=fill'
    )
    for (name, _), y, size, color in zip(
        credits, [10, 45, 78], [27, 25, 21], ['white', 'white', '0xc8ded7']
    ):
        graph += (
            f",drawtext=fontfile='{font}':textfile='{source / name}':"
            f'x=22:y={y}:fontsize={size}:fontcolor={color}'
        )
    graph += ',format=yuv420p[video]'
    command = [
        'ffmpeg', '-hide_banner', '-loglevel', 'warning', '-n',
        '-filter_complex_threads', '1', '-i', str(args.image),
        '-i', str(args.audio), '-i', str(args.english), '-i', str(args.turkish),
        '-filter_complex', graph, '-map', '[video]', '-map', '1:a:0',
        '-map', '2:s:0', '-map', '3:s:0', '-t', '84',
        '-r', '25', '-fps_mode', 'cfr', '-frames:v', '2100',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '24', '-threads', '2',
        '-profile:v', 'high', '-level:v', '4.0', '-video_track_timescale', '25000',
        '-c:a', 'aac', '-b:a', '160k', '-c:s', 'mov_text',
        '-metadata:s:a:0', 'language=kur', '-metadata:s:a:0', 'title=Kurmancî',
        '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English',
        '-metadata:s:s:1', 'language=tur', '-metadata:s:s:1', 'title=Türkçe',
        '-disposition:s:0', 'default', '-disposition:s:1', '0',
        '-metadata', 'title=H01 Hebûn — 84 second garden animatic v01',
        '-metadata', 'comment=Review cut; fictional Newroza Kawa garden. '
        'Kurmanci Sound narration with English/Turkish caption drafts. '
        'No presenter performance or publication approval.',
        '-movflags', '+faststart', str(args.output),
    ]
    subprocess.run(command, check=True)


if __name__ == '__main__':
    main()
