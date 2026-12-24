# eSpeak NG: local Kurmanji speech

This directory redistributes the eSpeak NG synthesizer under **GPL-3.0**;
the complete license and notices are in [COPYING](COPYING). The upstream
copyright notices are retained. This modified distribution was prepared
on 2026-12-23 for the site's Kurmancî reading control.

## Source and reproducible modification

The original browser distribution is Echogarden's `0.4.1` source release:

- [Exact distribution source and original generated files, commit 7ab07eba2d966ce45040c88d9be953e1d68640e7](https://github.com/echogarden-project/espeak-ng-emscripten/tree/7ab07eba2d966ce45040c88d9be953e1d68640e7)
- [Complete C/C++ engine, Emscripten wrapper and build scripts, source fork at 9a550bef455f03b459f51796e3482833aab7fbc0](https://github.com/echogarden-project/espeak-ng/tree/9a550bef455f03b459f51796e3482833aab7fbc0)
- [Download the complete engine source at that revision](https://github.com/echogarden-project/espeak-ng/archive/9a550bef455f03b459f51796e3482833aab7fbc0.tar.gz)
- [Local deterministic modification script](../../scripts/vendor-kurmanji-espeak.py)

The modification retains six unaltered files from the original packed
voice data: `intonations`, `ku_dict`, `lang/ira/ku`, `phondata`, `phonindex`
and `phontab`. It removes other packed files and rewrites the generated
loader's preload table with the resulting offsets and size. The synthesis
code, embedded WebAssembly and retained phoneme data are unchanged.

To reproduce, check out the distribution source at the exact commit above
and run:

```sh
python3 scripts/vendor-kurmanji-espeak.py --source-dir /path/to/espeak-ng-emscripten
python3 scripts/vendor-kurmanji-espeak.py --source-dir /path/to/espeak-ng-emscripten --check
```

The script checks every input and both generated runtime outputs against
pinned SHA-256 values, and preserves the upstream `COPYING` and package
metadata. The engine's own Emscripten build instructions and source are
available in the complete engine source tree linked above.

## Voice and runtime

The retained voice is `Kurdish`, identifier `ira/ku`, language `ku`.
Its Latin-script phoneme rules are for Kurmanji; it is not a Sorani voice.
See the [upstream Kurmanji pronunciation tests](https://github.com/espeak-ng/espeak-ng/blob/master/tests/language-pronunciation.test)
and [language rules](https://github.com/espeak-ng/espeak-ng/blob/master/dictsource/ku_rules).

The engine produces synthetic speech at 22,050 Hz without an installed
device voice, API key, external synthesis service or uploaded article text.
It loads locally on demand in the reading worker. The two runtime files
are 575,097 and 716,675 bytes (1,291,772 bytes total). This is a compact,
robotic voice; no claim of natural or independently reviewed pronunciation
quality is made. The upstream dictionary retains known older numeral
pronunciations, including `car` for the numeral `4`.
