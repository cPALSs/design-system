# FONTLOG — LSDS Metropolis

The six `Metropolis-*.woff2` files here are a **modified build** of Metropolis (internal family name `LSDS Metropolis`; CSS still declares `"Metropolis"` in `metropolis.css`). Weights: Regular, RegularItalic, Medium, SemiBold, Bold, BoldItalic.

## Sources

| Part | Source |
|---|---|
| Outlines, metrics, Vietnamese glyphs | Metropolis 2.000 "Việt hóa" build attributed to **Catterio** (distributed via fontchuan.com / s99.vn). Bao's download: `~/cPALSs/Inbox/Metropolis.zip` (18 OTFs). Name table copyright: Chris Simpson 2016. |
| Pair kerning (GPOS `kern`) | Upstream **Metropolis v11** by Chris Simpson ([github.com/chrismsimpson/Metropolis](https://github.com/chrismsimpson/Metropolis)), the woff2 files EGLNY self-hosted at `eglny@de71388:assets/fonts/`. |

## What was modified and why

- **Vietnamese coverage.** Upstream v11 lacks 44 of the 52 lowercase Vietnamese letters, so `ơ ư ạ ế ộ …` fell back to the system font mid-word. The Việt hóa build has all 134 Vietnamese letters (upper and lower case). Latin advance widths, glyph bounds, and vertical metrics are identical to v11.
- **Kerning grafted from v11.** The Việt hóa build ships no GPOS. `tools/fonts/metropolis-vi.py` copies v11's pair-kerning lookups, re-sorted to the new glyph IDs. v11's mark/mkmk lookups are dropped (they depend on a GDEF mark-attachment class table the Việt hóa build lacks, and VI text is precomposed). 8 Latvian comma-accent glyphs that the Việt hóa build doesn't contain are pruned from the kerning.
- **Tone-marked letters are unkerned** (they have no v11 pairs). This is a deliberate, safe default: kerning `Tố` like `To` would push tone marks into the `T` / `V` / `Y` overhang.
- **Renamed** internal family to `LSDS Metropolis` (PostScript `LSDSMetropolis-*`) and set a description string, since this is a modified build. DSIG dropped.

Verified at build time: coverage tables sorted, 99 sampled Latin pairs kern identically to v11 in all six weights, 134/134 Vietnamese letters present.

## Licensing

- Upstream Metropolis is released under the **Unlicense** (public domain dedication).
- The Việt hóa additions **came with no license file or stated license**. Treat redistribution of these glyphs as unconfirmed until Catterio (or the distributor) states terms. **Needs Bao's decision** before relying on this for anything beyond our own sites.

## Rebuild

Needs Python 3 with `fonttools` and `brotli` (`python3 -m venv /tmp/ftenv && /tmp/ftenv/bin/pip install fonttools brotli`).

```bash
unzip ~/cPALSs/Inbox/Metropolis.zip -d /tmp/metro-vi
mkdir -p /tmp/metro-v11
for w in Regular RegularItalic Medium SemiBold Bold BoldItalic; do
  git -C ~/cPALSs/Operations/Sites/eglny show de71388:assets/fonts/Metropolis-$w.woff2 > /tmp/metro-v11/Metropolis-$w.woff2
done
/tmp/ftenv/bin/python tools/fonts/metropolis-vi.py --vi-dir /tmp/metro-vi --ref-dir /tmp/metro-v11 --out-dir src/fonts
```

The script exits non-zero if any weight fails the kerning, coverage-order, or Vietnamese-coverage checks. Output is byte-identical apart from the `head` timestamp.
