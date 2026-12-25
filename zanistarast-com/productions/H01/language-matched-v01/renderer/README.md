# H01 matched-language motion sample

This reuses the existing H01 v15-r01 §§1–3.2 84-second sample, its eight scenes,
25 fps and 1280×720 vector animation. Only the selected locale's graphic labels
are rendered. The Kurmancî AAC is retained, while the authorized new EN/TR speech
is supplied separately. No music, portrait, presenter or photo has been added.

`../texts.json` is the source package. `locales.<locale>.visuals` must provide all
41 exact keys from `visual-keys.json`; the renderer rejects unmapped visible text.
HEBÛN, Veysi Eken, A/B and the exact source/version locator remain identifiers.
Long labels are measured using Sharp/Pango and fitted to their original fields.

Runtime dependencies: Node.js with Sharp, ffmpeg/ffprobe; Python for mux checks;
Pillow and NumPy for decoded-frame QA; Tesseract's installed English model for
corroborating OCR only. OCR does not establish native TR/KU correctness.

Example from the package root:

```sh
node renderer/render_localized.mjs --locale tr --texts texts.json --output output/tr/video-only-v01.mp4
python renderer/write_captions.py --texts texts.json --output-root output
python renderer/assemble_localized.py --locale tr --video output/tr/video-only-v01.mp4 --audio audio/tr/narration.wav --subtitle-en output/tr/captions.en.vtt --subtitle-tr output/tr/captions.tr.vtt --output output/tr/H01-Hebun-tr-v01.mp4 --qa output/qa/tr/final-mux.json
python renderer/review_encoded.py --locale tr --video output/tr/video-only-v01.mp4 --texts texts.json --qa-dir output/qa/tr
node renderer/contact_sheet.mjs output/qa/tr
```

For Kurmancî, point `--audio` to the existing original AAC and add `--retain-aac`.
The mux checks packet equality. New speech longer than 84.1 seconds is rejected
rather than silently cut. Each final output is 84 seconds and has `faststart`.
Optional EN/TR soft subtitles default to off in the file. The site can select the
same-language track for EN/TR; Kurmancî starts with subtitles off.

Existing files are preserved. The English r01 video and QA were retained when a
label was shortened from “The same person” to the equivalent “Same person” to
avoid shrinking the text below the current 24 px minimum. Its accepted renderer
candidate uses `video-only-v02.mp4`, `--revision 2`; the final delivery filename is
still `H01-Hebun-en-v01.mp4` because this is the first matched-language delivery.

Checks cover complete decoding, stream languages, dimensions, frame count,
faststart, original KU packet identity, soft-subtitle text/time roundtrip,
strict visible-text locale membership, measured font sizes and actual decoded
body-motion differences. These do not close narration pronunciation/semantic
synchronization, native speaker review, author acceptance or browser review.
The source animation is a conceptual explanation, not scientific evidence.
