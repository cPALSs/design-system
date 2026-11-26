#!/usr/bin/env python3
"""Build the LSDS Vietnamese Metropolis webfonts (see src/fonts/FONTLOG.md).

Takes the Vietnamese-complete Metropolis OTFs (outlines + VI glyphs, no GPOS),
grafts the pair-kerning lookups from upstream Metropolis v11, renames the
internal family to "LSDS Metropolis", and writes woff2 files under the same
names src/fonts/metropolis.css expects.

Usage (needs fonttools + brotli):
  python tools/fonts/metropolis-vi.py --vi-dir /tmp/metro-vi --ref-dir /tmp/metro-v11 --out-dir src/fonts
"""

import argparse
import copy
import logging
import unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

logging.getLogger("fontTools").setLevel(logging.ERROR)

ROOT = Path(__file__).resolve().parents[2]
WEIGHTS = ["Regular", "RegularItalic", "Medium", "SemiBold", "Bold", "BoldItalic"]
SAMPLE_PAIRS = [(a, b) for a in "TAVLYPFWrvy" for b in "oaeVTAY.,"]
DESCRIPTION = (
    "Modified for the Little Saigon Sacramento Design System: Vietnamese glyphs from the "
    "Metropolis+ Viet hoa build (Catterio); kerning from upstream Metropolis v11 "
    "(Chris Simpson, Unlicense)."
)


def vietnamese_letters():
    tones = ["", "\u0300", "\u0301", "\u0303", "\u0309", "\u0323"]
    out = {"đ", "Đ"}
    for base in "aăâeêioôơuưy":
        for tone in tones:
            ch = unicodedata.normalize("NFC", base + tone)
            if not ch.isascii():
                out.update({ch, ch.upper()})
    return sorted(out)


def pairpos(font):
    return [
        st
        for lookup in font["GPOS"].table.LookupList.Lookup
        if lookup.LookupType == 2
        for st in lookup.SubTable
    ]


def kern_pairs(font, pairs):
    cmap = font.getBestCmap()
    res = {}
    for a, b in pairs:
        ga, gb = cmap[ord(a)], cmap[ord(b)]
        val = 0
        for st in pairpos(font):
            cov = st.Coverage.glyphs
            if ga not in cov:
                continue
            if st.Format == 1:
                for rec in st.PairSet[cov.index(ga)].PairValueRecord:
                    if rec.SecondGlyph == gb:
                        val += getattr(rec.Value1, "XAdvance", 0) or 0
                        break
                else:
                    continue
                break
            c1 = st.ClassDef1.classDefs.get(ga, 0)
            c2 = st.ClassDef2.classDefs.get(gb, 0)
            x = getattr(st.Class1Record[c1].Class2Record[c2].Value1, "XAdvance", 0) or 0
            if x:
                val += x
                break
        res[a + b] = val
    return res


def find_ref(ref_dir, weight):
    for ext in (".woff2", ".otf", ".ttf", ".woff"):
        path = ref_dir / f"Metropolis-{weight}{ext}"
        if path.exists():
            return path
    raise SystemExit(f"Missing v11 reference for {weight} in {ref_dir}")


def build(weight, vi_dir, ref_dir, out_dir):
    new = TTFont(vi_dir / f"Metropolis-{weight}.otf")
    old = TTFont(find_ref(ref_dir, weight))
    ref = kern_pairs(old, SAMPLE_PAIRS)

    # Kern only: v11 mark/mkmk lookups need a GDEF MarkAttachClassDef the VI build lacks,
    # and VI text is precomposed. Glyphs absent from the VI build (Latvian commaaccents) are pruned.
    keep = set(old.getGlyphOrder()) & set(new.getGlyphOrder())
    opts = subset.Options()
    opts.layout_features = ["kern"]
    opts.glyph_names = True
    opts.notdef_outline = True
    opts.name_IDs = ["*"]
    subsetter = subset.Subsetter(opts)
    subsetter.populate(glyphs=sorted(keep))
    subsetter.subset(old)

    # Coverage and pair sets must be sorted by the new font's glyph IDs.
    gpos = copy.deepcopy(old["GPOS"])
    gid = new.getReverseGlyphMap()
    for st in [st for lookup in gpos.table.LookupList.Lookup for st in lookup.SubTable]:
        glyphs = st.Coverage.glyphs
        order = sorted(range(len(glyphs)), key=lambda i: gid[glyphs[i]])
        st.Coverage.glyphs = [glyphs[i] for i in order]
        if st.Format == 1:
            st.PairSet = [st.PairSet[i] for i in order]
            for ps in st.PairSet:
                ps.PairValueRecord.sort(key=lambda r: gid[r.SecondGlyph])
    new["GPOS"] = gpos
    if "DSIG" in new:
        del new["DSIG"]

    names = new["name"]
    for rec in names.names:
        if rec.nameID in (1, 4, 16):
            rec.string = rec.toUnicode().replace("Metropolis", "LSDS Metropolis", 1)
        if rec.nameID == 6:
            rec.string = rec.toUnicode().replace("Metropolis", "LSDSMetropolis", 1)
    names.setName(DESCRIPTION, 10, 3, 1, 0x409)

    new.flavor = "woff2"
    out = out_dir / f"Metropolis-{weight}.woff2"
    new.save(out)

    built = TTFont(out)
    got = kern_pairs(built, SAMPLE_PAIRS)
    gid2 = built.getReverseGlyphMap()
    sorted_ok = all(
        [gid2[g] for g in st.Coverage.glyphs] == sorted(gid2[g] for g in st.Coverage.glyphs)
        for st in pairpos(built)
    )
    cmap = built.getBestCmap()
    vi = vietnamese_letters()
    vi_missing = [ch for ch in vi if ord(ch) not in cmap]
    nonzero = sum(1 for v in ref.values() if v)
    print(
        weight,
        "| coverage sorted:", sorted_ok,
        "| kern pairs match:", got == ref, f"({nonzero} nonzero of {len(ref)} sampled)",
        "| e.g. To", ref["To"], got["To"], "AV", ref["AV"], got["AV"],
        f"| VI letters {len(vi) - len(vi_missing)}/{len(vi)}",
        f"missing {''.join(vi_missing)}" if vi_missing else "",
    )
    return sorted_ok and got == ref and not vi_missing


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--vi-dir", type=Path, default=Path("/tmp/metro-vi"),
                        help="unzipped Metropolis Viet hoa OTFs (default: /tmp/metro-vi)")
    parser.add_argument("--ref-dir", type=Path, default=Path("/tmp/metro-v11"),
                        help="upstream Metropolis v11 woff2/otf for kerning (default: /tmp/metro-v11)")
    parser.add_argument("--out-dir", type=Path, default=ROOT / "src" / "fonts",
                        help="output dir for woff2 (default: src/fonts)")
    args = parser.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)
    ok = all([build(w, args.vi_dir, args.ref_dir, args.out_dir) for w in WEIGHTS])
    raise SystemExit(0 if ok else 1)


if __name__ == "__main__":
    main()
