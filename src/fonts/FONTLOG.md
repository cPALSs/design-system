# FONTLOG — LSDS Metropolis

The six `Metropolis-*.woff2` files here are a **modified build** of Metropolis (internal family name `LSDS Metropolis`; CSS still declares `"Metropolis"` in `metropolis.css`). Weights: Regular, RegularItalic, Medium, SemiBold, Bold, BoldItalic.

## Sources

| Part | Source |
|---|---|
| Outlines, metrics, Vietnamese glyphs | Metropolis 2.000 "Việt hóa" build attributed to **Catterio** (distributed via fontchuan.com / s99.vn), downloaded as `Metropolis.zip` (18 OTFs). Name table copyright: Chris Simpson 2016. |
| Pair kerning (GPOS `kern`) | Upstream **Metropolis v11** by Chris Simpson ([github.com/chrismsimpson/Metropolis](https://github.com/chrismsimpson/Metropolis)), the woff2 files eglny.com self-hosted at `cPALSs/eglny@de71388:assets/fonts/`. |

## What was modified and why

- **Vietnamese coverage.** Upstream v11 lacks 44 of the 52 lowercase Vietnamese letters, so `ơ ư ạ ế ộ …` fell back to the system font mid-word. The Việt hóa build has all 134 Vietnamese letters (upper and lower case). Latin advance widths, glyph bounds, and vertical metrics are identical to v11.
- **Kerning grafted from v11.** The Việt hóa build ships no GPOS. `tools/fonts/metropolis-vi.py` copies v11's pair-kerning lookups, re-sorted to the new glyph IDs. v11's mark/mkmk lookups are dropped (they depend on a GDEF mark-attachment class table the Việt hóa build lacks, and VI text is precomposed). 8 Latvian comma-accent glyphs that the Việt hóa build doesn't contain are pruned from the kerning.
- **Vietnamese letters kerned with a collision clamp.** 70 letters had no v11 pairs although their base letter does (`ố ơ ệ ỵ Đ …`, plus `Ģ Ķ Ő Ŗ`). Each pair starts from the v11 value of its base pair (NFD base; `Đ`→`D`), then the clamp reads the real outlines in 20-unit horizontal bands (tone marks and dot-below included, ±1 band of diagonal tolerance). Wherever the letter's outline differs from its base, it must clear the neighbour by at least max(40 units, the base pair's tightest gap); otherwise the kern is reduced toward 0, never past it. Horn letters use their own right edge (`ơY` ends up at 0). About 2,000 v11-inherited VI pairs per weight, roughly 480 of them clamped. Letters whose row and column survive unchanged join their base's kerning classes; the rest are explicit pairs in a subtable placed ahead of the class subtables.
- **Additional kerning for `T`, `F`, `P`, and quotes.** Upstream v11 leaves `T`, `F`, `P`, and quote marks (`' " ‘ ’ “ ”`) unkerned against lowercase vowels, `F`/`P`/quotes unkerned against uppercase `A`/`O`, and `T`/`F`/`P` unkerned against `.` and `,` (and `TA` unkerned in RegularItalic). `tools/fonts/metropolis-vi.py` derives per-weight base kerns from outline band gaps calibrated to v11's own overhanging pairs (`V`/`W`/`Y` + `o`/`A`, `v`/`w`/`y` + `.`, `n`+`o`, `H`+`o`), leaving straight-stemmed uppercase pairs (`TE`, `TU`, `FE`, `FO`, `FU`, `PE`, `PO`, `PU`, quote+`E`/`U`) at 0 and preserving all existing non-zero v11 pairs. Accented and Vietnamese vowel variants (`ă â ê ô ơ ư` with tone and dot-below forms) inherit those base kerns and pass through the same 20-unit band collision clamp (capped at each weight's `n`+`o` gap, floor 40 units) so diacritics stay clear of `T`'s crossbar, `F`'s middle bar, `P`'s bowl, and quotes. Adds ~860–950 pairs per weight (~25–33 clamped).
- **Renamed** internal family to `LSDS Metropolis` (PostScript `LSDSMetropolis-*`) and set a description string, since this is a modified build. DSIG dropped.

Verified at build time, all six weights: coverage tables sorted; every existing v11 and VI pair in the base tables keeps identical HarfBuzz advances; every newly added pair shapes to its clamped target; 134/134 Vietnamese letters present.

## Licensing

- Upstream Metropolis is released under the **Unlicense** (public domain dedication).
- The Việt hóa additions **came with no license file or stated license**. Treat redistribution of these glyphs as unconfirmed until Catterio (or the distributor) states terms. cPALSs uses this build on its own sites only.

## Rebuild

Needs Python 3 with `fonttools`, `brotli`, and `uharfbuzz` (`python3 -m venv /tmp/ftenv && /tmp/ftenv/bin/pip install fonttools brotli uharfbuzz`).

```bash
unzip tools/fonts/Metropolis.zip -d /tmp/metro-vi
mkdir -p /tmp/metro-v11
for w in Regular RegularItalic Medium SemiBold Bold BoldItalic; do
  git -C path/to/eglny show de71388:assets/fonts/Metropolis-$w.woff2 > /tmp/metro-v11/Metropolis-$w.woff2
done
/tmp/ftenv/bin/python tools/fonts/metropolis-vi.py --vi-dir /tmp/metro-vi --ref-dir /tmp/metro-v11 --out-dir src/fonts
```

The script prints the kerning stats and largest clamps per weight, and exits non-zero if any weight fails the Latin-parity, Vietnamese-target, coverage-order, or Vietnamese-coverage checks. Output is byte-identical apart from the `head` timestamp.
