# eSpeak NG: local male speech in three languages

This directory redistributes the eSpeak NG synthesizer under **GPL-3.0**;
the complete license and notices are in [COPYING](COPYING). Upstream copyright
notices are retained. This modified distribution was extended for the site's
English, Turkish and Kurmancî male reading control in revision `20261224-1`.
The preceding Kurmancî-only distribution was prepared on 2026-12-23.

## Source and reproducible modification

The original browser distribution is Echogarden's `0.4.1` source release:

- [Exact distribution source and original generated files, commit 7ab07eba2d966ce45040c88d9be953e1d68640e7](https://github.com/echogarden-project/espeak-ng-emscripten/tree/7ab07eba2d966ce45040c88d9be953e1d68640e7)
- [Complete C/C++ engine, Emscripten wrapper and build scripts, source fork at 9a550bef455f03b459f51796e3482833aab7fbc0](https://github.com/echogarden-project/espeak-ng/tree/9a550bef455f03b459f51796e3482833aab7fbc0)
- [Download the complete engine source at that revision](https://github.com/echogarden-project/espeak-ng/archive/9a550bef455f03b459f51796e3482833aab7fbc0.tar.gz)
- [Local deterministic modification script](../../scripts/vendor-kurmanji-espeak.py)

The modification retains eleven unaltered files from the original packed data:
`intonations`, `en_dict`, `tr_dict`, `ku_dict`, `lang/gmw/en`, `lang/trk/tr`,
`lang/ira/ku`, `voices/!v/m3`, `phondata`, `phonindex` and `phontab`. It removes
other packed files and rewrites the generated loader's preload table with the
resulting offsets and size. The synthesis code, embedded WebAssembly, retained
language dictionaries and male variant file are unchanged.

To reproduce, check out the distribution source at the exact commit above
and run:

```sh
python3 scripts/vendor-kurmanji-espeak.py --source-dir /path/to/espeak-ng-emscripten
python3 scripts/vendor-kurmanji-espeak.py --source-dir /path/to/espeak-ng-emscripten --check
```

The script checks every input and both generated runtime outputs against
pinned SHA-256 values, and preserves upstream `COPYING` and package metadata.
The engine's own Emscripten build instructions and source are available in the
complete engine source tree linked above.

| Runtime file | Bytes | SHA-256 |
| --- | ---: | --- |
| espeak-ng.js | 575,507 | f70a6c13eb90e52b0b6af1bd523c803ab0f84f5269854952aaba9190b57807ca |
| espeak-ng.data | 932,237 | 4ba0831d8a0fc4b3dc0317c228f4204255bdb0f46d439429374e0eb5f7865cd6 |

## Voices and runtime

| Reading language | Base voice | Identifier | Selected male voice |
| --- | --- | --- | --- |
| English | English (Great Britain) | gmw/en | en+m3 |
| Türkçe | Turkish | trk/tr | tr+m3 |
| Kurmancî | Kurdish | ira/ku | ku+m3 |

The original `m3` variant identifies itself as `male3`, declares `gender male`
and specifies its own pitch range and formant profile. The worker calls
`set_voice('en+m3', null)`, `set_voice('tr+m3', null)` or
`set_voice('ku+m3', null)` to select the named voice with that actual variant.
Passing a language property instead of `null` would use a different selection
API that may ignore the suffix. This implementation checks the variant's
presence and identity; regression tests also observe the engine opening the
male variant during each language selection. It does not substitute a lower
pitch for selecting the male voice.

The retained Kurdish Latin-script phoneme rules are for Kurmanji, not Sorani.
See upstream [Kurmanji pronunciation tests](https://github.com/espeak-ng/espeak-ng/blob/master/tests/language-pronunciation.test)
and [language rules](https://github.com/espeak-ng/espeak-ng/blob/master/dictsource/ku_rules).
The upstream dictionary retains known older numeral pronunciations, including
`car` for the numeral `4`.

The engine produces synthetic speech at 22,050 Hz without an installed device
voice, API key, external synthesis service or uploaded article text. It loads
locally on demand in the reading worker. The two runtime files total 1,507,744
bytes. These are compact, robotic male voices; no claim of natural or
independently reviewed pronunciation quality is made.

The wrapper's worker URL and the worker's loader import carry revision
`20261224-1`. The worker also fetches `espeak-ng.data?v=20261224-1` from the
same origin and provides the bytes through the upstream `getPreloadedPackage`
hook, checking their expected size. Thus an older cached Kurmancî-only data
file cannot be paired with the new loader, while the generated loader remains
unchanged except for its reproducible preload table.
