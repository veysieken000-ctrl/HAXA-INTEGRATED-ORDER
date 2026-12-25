# Hebûn Ontolojisi — title/author correction and first-section production

Official title: **Hebûn Ontolojisi**. Display author: **Veysi yê MALA SAF**.
The picture titles are Türkçe “Hebûn Ontolojisi”, English “Hebûn Ontology” and
Kurmancî “Ontolojiya Hebûnê”. This is a display change; historical scientific
source facts inside the retained source package are not globally rewritten.

The 112px header has separate rows for the work title, current scene title and
source credit. All remaining graphic text retains the approved source meaning.
The three v03 files preserve the existing 84-second B01 excerpt and original v02
AAC packets. They remain historical candidates and are not the complete H01.

The v04 files complete the first public-narration section B01 by inserting its
previously omitted exact paragraph P02. They do not complete all nine sections.
The edit is exactly 581 retained source frames + 750 new frames + 1519 retained
source frames: 2850 frames, 25fps, 114 seconds. Before 23.24s the old time is used;
23.24–53.24s is the new paragraph; after it the old time is new time minus 30s.
Only the last 0.32s of the new insert crossfades into the retained next source
body frame, keeping the retained picture body frames unchanged.

In the first new phase, A continues while old leaves fall and new leaves grow.
In the second, B and A both continue; a particular branch separates from B and
roots as the separately identified cutting C. This is a conceptual example,
not a universal claim that cutting alone guarantees roots and not a measured
creation time of Öz. Source, separation, root growth and observed development
remain distinct. No person, portrait, presenter, face or new music is used.

Inputs `texts.json` and `gap-texts.json` contain the source-bound words and
localized graphics. Strict keysets and measured Sharp/Pango widths prevent
untranslated labels or text being silently removed to make room. Runtime needs
Node/Sharp and ffmpeg/ffprobe. Decoded review uses Python, Pillow, NumPy and the
installed English Tesseract model; its OCR cannot certify native TR/KU grammar.

Example, from the package root:

```sh
node renderer/render_full_b01.mjs --locale tr --texts texts.json --gap-texts gap-texts.json --output output-v04/tr/video-only-v04.mp4
python renderer/write_b01_transcripts.py --texts texts.json --gap-texts gap-texts.json --output-root output-v04
python renderer/mux_full_b01.py --locale tr --video output-v04/tr/video-only-v04.mp4 --audio-source B01_AUDIO/tr/b01-full.m4a --output output-v04/tr/H01-Hebun-tr-v04.mp4 --qa output-v04/qa/tr/final-mux.json
python renderer/review_full_b01.py --locale tr --video output-v04/tr/H01-Hebun-tr-v04.mp4 --texts texts.json --gap-texts gap-texts.json --qa-dir output-v04/qa/tr
```

The supplied 114-second AAC is copied at mux time with no further transcoding.
No subtitle track, VTT, subtitle selector or inline caption is part of this
candidate. The legacy `captions.json` filename now holds 12-cue transcript data.
The requested 1.25× speed belongs to the native player's playback setting, not
the encoded media; it does not change the audio stream or its natural duration.

Source/body comparisons, stream counts, duration, full decode, faststart,
visible locale/credit checks, minimum 24px type, and AAC packet equality are
technical checks only. Pronunciation, semantic synchronization, native-language
review, author acceptance and real-browser verification remain open.
