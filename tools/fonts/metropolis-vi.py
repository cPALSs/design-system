#!/usr/bin/env python3
"""Build the LSDS Vietnamese Metropolis webfonts (see src/fonts/FONTLOG.md).

Takes the Vietnamese-complete Metropolis OTFs (outlines + VI glyphs, no GPOS),
grafts the pair-kerning lookups from upstream Metropolis v11, extends that
kerning to the Vietnamese (and other unkerned accented) letters with an
outline-aware collision clamp, renames the internal family to
"LSDS Metropolis", and writes woff2 files under the same names
src/fonts/metropolis.css expects.

Usage (needs fonttools, brotli, uharfbuzz):
  python tools/fonts/metropolis-vi.py --vi-dir /tmp/metro-vi --ref-dir /tmp/metro-v11 --out-dir src/fonts
"""

import argparse
import copy
import io
import logging
import math
import unicodedata
from pathlib import Path

import uharfbuzz as hb
from fontTools import subset
from fontTools.otlLib.builder import buildPairPosGlyphsSubtable, buildValue
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

logging.getLogger("fontTools").setLevel(logging.ERROR)

ROOT = Path(__file__).resolve().parents[2]
WEIGHTS = ["Regular", "RegularItalic", "Medium", "SemiBold", "Bold", "BoldItalic"]
SAMPLE_PAIRS = [(a, b) for a in "TAVLYPFWrvy" for b in "oaeVTAY.,"]
QUOTES = ["'", '"', "\u2018", "\u2019", "\u201c", "\u201d"]
EXTRA_LEFTS = ["T", "F", "P", *QUOTES]
EXTRA_LC_VOWELS = ["a", "e", "o", "u"]
EXTRA_UC_VOWELS = ["A", "E", "O", "U"]
EXTRA_PUNCT = [".", ","]
DESCRIPTION = (
    "Modified for the Little Saigon Sacramento Design System: Vietnamese glyphs from the "
    "Metropolis+ Viet hoa build (Catterio); kerning from upstream Metropolis v11 "
    "(Chris Simpson, Unlicense), extended to T, F, P, quotes, and Vietnamese letters "
    "with a collision clamp."
)

# Collision clamp (font units, 1000 upm): edge profiles in BAND-high slices; a pair's
# marks must clear the neighbour by max(FLOOR, the base pair's tightest gap).
BAND = 20
FLOOR = 40
BASE_OVERRIDES = {"Đ": "D", "đ": "d"}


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


def graft_kerning(new, old):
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


def kerned_glyphs(font):
    out = set()
    for st in pairpos(font):
        out |= set(st.Coverage.glyphs)
        if st.Format == 1:
            for ps in st.PairSet:
                out |= {r.SecondGlyph for r in ps.PairValueRecord}
        else:
            out |= set(st.ClassDef1.classDefs) | set(st.ClassDef2.classDefs)
    return out


def kern_matrix(font, chars):
    """Effective kerning for every ordered pair, as HarfBuzz (Chrome) shapes it."""
    buf_font = copy.deepcopy(font)
    buf_font.flavor = None
    data = io.BytesIO()
    buf_font.save(data)
    hbfont = hb.Font(hb.Face(hb.Blob(data.getvalue())))

    def advances(text, kern):
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(hbfont, buf, {"kern": kern})
        return [p.x_advance for p in buf.glyph_positions]

    res = {}
    for a in chars:
        text = "".join(a + b for b in chars)
        on, off = advances(text, True), advances(text, False)
        assert len(on) == 2 * len(chars), f"unexpected shaping for {a!r}"
        for i, b in enumerate(chars):
            res[a, b] = on[2 * i] - off[2 * i]
    return res


class EdgePen(BasePen):
    """Flattens an outline into line segments."""

    def __init__(self, glyph_set):
        super().__init__(glyph_set)
        self.segments = []
        self.start = self.current = None

    def _moveTo(self, pt):
        self.start = self.current = pt

    def _lineTo(self, pt):
        self.segments.append((self.current, pt))
        self.current = pt

    def _curveToOne(self, p1, p2, p3):
        p0, prev = self.current, self.current
        for i in range(1, 17):
            t = i / 16
            mt = 1 - t
            pt = tuple(mt**3 * p0[k] + 3 * mt * mt * t * p1[k] + 3 * mt * t * t * p2[k] + t**3 * p3[k] for k in (0, 1))
            self.segments.append((prev, pt))
            prev = pt
        self.current = p3

    def _closePath(self):
        if self.current != self.start:
            self.segments.append((self.current, self.start))
        self.current = None

    def _endPath(self):
        self.current = None


def edge_profiles(font, glyph):
    """Per band: right side bearing of the ink (dilated ±1 band) and left side bearing."""
    pen = EdgePen(font.getGlyphSet())
    font.getGlyphSet()[glyph].draw(pen)
    extents = {}
    for (x0, y0), (x1, y1) in pen.segments:
        lo, hi = sorted((y0, y1))
        for band in range(math.floor(lo / BAND), math.floor(hi / BAND) + 1):
            if y0 == y1:
                xs = (x0, x1)
            else:
                ta = (max(lo, band * BAND) - y0) / (y1 - y0)
                tb = (min(hi, (band + 1) * BAND) - y0) / (y1 - y0)
                xs = (x0 + (x1 - x0) * ta, x0 + (x1 - x0) * tb)
            mn, mx = extents.get(band, (math.inf, -math.inf))
            extents[band] = (min(mn, *xs), max(mx, *xs))
    adv = font["hmtx"][glyph][0]
    lsb = {b: e[0] for b, e in extents.items()}
    rsb = {}
    for b in extents:
        near = [extents[n][1] for n in (b - 1, b, b + 1) if n in extents]
        rsb[b] = adv - max(near)
    return rsb, lsb


def ov_stats(pa, pb):
    """Minimum and mean horizontal gap across overlapping vertical bands."""
    rsb, lsb = pa[0], pb[1]
    bands = sorted(rsb.keys() & lsb.keys())
    if not bands:
        return None, None
    gaps = [rsb[b] + lsb[b] for b in bands]
    return min(gaps), sum(gaps) / len(gaps)


def clamp(k0, left, right, base_left, base_right, cap_required=None):
    """Least-negative-change kern so the pair's differing bands clear required gap."""
    rsb, lsb = left[0], right[1]
    brsb, blsb = base_left[0], base_right[1]
    base_bands = brsb.keys() & blsb.keys()
    base_gap = min((brsb[b] + blsb[b] for b in base_bands), default=math.inf) + k0
    if math.isinf(base_gap):
        required = FLOOR
    elif cap_required is not None:
        required = max(FLOOR, min(base_gap, cap_required))
    else:
        required = max(FLOOR, base_gap)
    need = k0
    for b in rsb.keys() & lsb.keys():
        if b in base_bands and abs(rsb[b] - brsb[b]) <= 2 and abs(lsb[b] - blsb[b]) <= 2:
            continue
        need = max(need, required - (rsb[b] + lsb[b]))
    if k0 >= 0 or need <= k0:
        return k0
    return min(0, math.ceil(need))


def derive_extra_base_kerning(k_orig, prof):
    """Derive base kerning for T, F, P, and quotes from outline optical gaps vs v11 pairs."""
    ref_cap_lc_min = sum(ov_stats(prof[a], prof["o"])[0] + k_orig[a, "o"] for a in "VWY") / 3
    ref_cap_lc_mean = sum(ov_stats(prof[a], prof["o"])[1] + k_orig[a, "o"] for a in "VWY") / 3
    ref_no_min, _ = ov_stats(prof["n"], prof["o"])
    ref_Ho_min, _ = ov_stats(prof["H"], prof["o"])
    ref_cap_A_min = sum(ov_stats(prof[a], prof["A"])[0] + k_orig[a, "A"] for a in "VW") / 2
    ref_vdot_k = (k_orig["v", "."] + k_orig["w", "."] + k_orig["y", "."]) / 3
    ref_Yo_k = k_orig["Y", "o"]

    def neg(val, cap=-140):
        v = round(val)
        return 0 if v > -8 else max(cap, v)

    out = {}

    # T + lowercase vowels (crossbar over x-height) and baseline punctuation.
    # T+E and T+U stay at 0 (vertical cap-height stems); T+A/T+O keep v11 values when present.
    t_lc_target_mean = ref_cap_lc_mean + 55
    for b in EXTRA_LC_VOWELS:
        if k_orig.get(("T", b), 0) == 0:
            mn, mean = ov_stats(prof["T"], prof[b])
            scale = 0.85 if b == "u" else 1.0
            out["T", b] = neg(max(t_lc_target_mean - mean, ref_cap_lc_min - mn) * scale, cap=round(ref_Yo_k * 0.82))
    if k_orig.get(("T", "A"), 0) == 0:
        mn, _ = ov_stats(prof["T"], prof["A"])
        out["T", "A"] = neg(ref_cap_A_min - mn, cap=-55)
    for b in EXTRA_PUNCT:
        if k_orig.get(("T", b), 0) == 0:
            out["T", b] = neg(ref_vdot_k * 0.90, cap=-115)

    # F + vowels & baseline punctuation (middle bar limits lowercase; E, O, U stay at 0).
    f_min_floor = max(FLOOR + 30, ref_no_min * 0.76)
    for b in EXTRA_LC_VOWELS:
        if k_orig.get(("F", b), 0) == 0:
            mn, mean = ov_stats(prof["F"], prof[b])
            out["F", b] = neg(max(-(mean - (ref_cap_lc_mean + 135)) * 0.35, f_min_floor - mn), cap=-55)
    if k_orig.get(("F", "A"), 0) == 0:
        mn, _ = ov_stats(prof["F"], prof["A"])
        out["F", "A"] = neg((ref_cap_lc_min + 12) - mn, cap=-75)
    for b in EXTRA_PUNCT:
        if k_orig.get(("F", b), 0) == 0:
            out["F", b] = neg(ref_vdot_k * 1.00, cap=-120)

    # P + vowels & baseline punctuation (upper bowl limits lowercase; E, O, U stay at 0).
    p_min_floor = max(FLOOR + 20, ref_no_min * 0.72)
    for b in EXTRA_LC_VOWELS:
        if k_orig.get(("P", b), 0) == 0:
            mn, mean = ov_stats(prof["P"], prof[b])
            out["P", b] = neg(max(-(mean - (ref_cap_lc_mean + 45)) * 0.30, p_min_floor - mn), cap=-35)
    if k_orig.get(("P", "A"), 0) == 0:
        mn, _ = ov_stats(prof["P"], prof["A"])
        out["P", "A"] = neg((ref_cap_lc_min + 10) - mn, cap=-75)
    for b in EXTRA_PUNCT:
        if k_orig.get(("P", b), 0) == 0:
            out["P", b] = neg(ref_vdot_k * 1.10, cap=-130)

    # Quotes + vowels (E and U have vertical cap-height stems and stay at 0).
    for q in QUOTES:
        for b in EXTRA_LC_VOWELS:
            if k_orig.get((q, b), 0) == 0:
                mn, _ = ov_stats(prof[q], prof[b])
                out[q, b] = neg(ref_cap_lc_min - mn, cap=-65)
        if k_orig.get((q, "A"), 0) == 0:
            mn, _ = ov_stats(prof[q], prof["A"])
            out[q, "A"] = neg((ref_cap_A_min - 25) - mn, cap=-85)
        if k_orig.get((q, "O"), 0) == 0:
            mn, _ = ov_stats(prof[q], prof["O"])
            out[q, "O"] = neg((ref_Ho_min + 8) - mn, cap=-40)

    # Safety clamp against FLOOR on base pairs themselves.
    safe = {}
    for (a, b), k in out.items():
        if not k:
            continue
        mn, _ = ov_stats(prof[a], prof[b])
        if mn is not None and mn + k < FLOOR:
            k = min(0, math.ceil(FLOOR - mn))
        if k:
            safe[a, b] = k
    return safe, ref_no_min


def group_of(left):
    return "quotes" if left in QUOTES else left


def add_vi_kerning(font):
    cmap = font.getBestCmap()
    kerned = kerned_glyphs(font)
    letters = {chr(cp): g for cp, g in cmap.items() if not unicodedata.category(chr(cp)).startswith(("M", "C", "Z"))}
    orig = sorted(c for c, g in letters.items() if g in kerned)
    base = {c: c for c in orig}
    for c, g in sorted(letters.items()):
        if not c.isalpha() or g in kerned:
            continue
        b = BASE_OVERRIDES.get(c, unicodedata.normalize("NFD", c)[0])
        if b != c and b in base and b in orig:
            base[c] = b
    new = sorted(c for c in base if c not in orig)

    # Extra characters needed for T/F/P/quotes kerning + all accented vowels (incl. u/U/E variants).
    vowel_bases = set(EXTRA_LC_VOWELS + EXTRA_UC_VOWELS)
    extra_base_of = {}
    for c in letters:
        if c in EXTRA_PUNCT or c in vowel_bases:
            extra_base_of[c] = c
        elif c.isalpha():
            b = BASE_OVERRIDES.get(c, unicodedata.normalize("NFD", c)[0])
            if b in vowel_bases:
                extra_base_of[c] = b
    extra_chars = sorted(
        c for c in letters
        if c not in base and (c in EXTRA_LEFTS or c in extra_base_of or c in "Hn")
    )
    chars = orig + new + extra_chars

    lookup0, *other = [lk for lk in font["GPOS"].table.LookupList.Lookup if lk.LookupType == 2]
    for lk in other:
        for st in lk.SubTable:
            assert not ({letters[c] for c in new + extra_chars} & set(st.Coverage.glyphs)), "glyph in a secondary lookup"

    k_orig = kern_matrix(font, chars)
    prof = {c: edge_profiles(font, letters[c]) for c in chars}
    extra_base, ref_no_min = derive_extra_base_kerning(k_orig, prof)

    target, clamps, extra_pairs = {}, [], set()
    # 1. Existing v11-inherited VI kerning (identical to HEAD).
    vi_chars = orig + new
    for a in vi_chars:
        for b in vi_chars:
            if a in orig and b in orig:
                continue
            k0 = k_orig[base[a], base[b]]
            k = clamp(k0, prof[a], prof[b], prof[base[a]], prof[base[b]]) if k0 else 0
            target[a, b] = k
            if k != k0:
                clamps.append(("VI", a + b, k0, k))

    # 2. Newly designed T, F, P, and quotes kerning (never overwrites non-zero HEAD pairs).
    for a in EXTRA_LEFTS:
        if a not in letters:
            continue
        for b, rb in sorted(extra_base_of.items()):
            if (a, rb) not in extra_base:
                continue
            if k_orig.get((a, b), 0) != 0 or target.get((a, b), 0) != 0:
                continue
            k0 = extra_base[a, rb]
            k = k0 if b == rb else clamp(k0, prof[a], prof[b], prof[a], prof[rb], cap_required=ref_no_min)
            target[a, b] = k
            extra_pairs.add((a, b))
            if k != k0:
                clamps.append((group_of(a), a + b, k0, k))

    # Join a letter to its base's classes only when its whole row/column kerns unchanged.
    join_left = [c for c in new if all(target.get((c, b), 0) == k_orig[base[c], base[b]] for b in vi_chars)]
    join_right = [
        c for c in new
        if all(target.get((a, c), 0) == k_orig[base[a], base[c]] for a in vi_chars if (a, c) not in extra_pairs)
    ]
    gid = font.getReverseGlyphMap()
    for st in lookup0.SubTable:
        if st.Format != 2:
            continue
        cov = set(st.Coverage.glyphs)
        for c in join_left:
            b = letters[base[c]]
            if b in cov:
                cov.add(letters[c])
                if st.ClassDef1.classDefs.get(b):
                    st.ClassDef1.classDefs[letters[c]] = st.ClassDef1.classDefs[b]
        st.Coverage.glyphs = sorted(cov, key=gid.get)
        for c in join_right:
            if st.ClassDef2.classDefs.get(letters[base[c]]):
                st.ClassDef2.classDefs[letters[c]] = st.ClassDef2.classDefs[letters[base[c]]]

    # Everything the classes can't express becomes an explicit pair, ahead of the class subtables.
    actual = kern_matrix(font, chars)
    exceptions = {
        (letters[a], letters[b]): (buildValue({"XAdvance": k}), None)
        for (a, b), k in target.items()
        if actual[a, b] != k
    }
    if exceptions:
        lookup0.SubTable.insert(0, buildPairPosGlyphsSubtable(exceptions, gid, valueFormat1=4, valueFormat2=0))
        lookup0.SubTableCount = len(lookup0.SubTable)

    final = kern_matrix(font, chars)
    latin_kept = [(a, b) for a in orig for b in orig if (a, b) not in extra_pairs]
    latin_ok = all(final[p] == k_orig[p] for p in latin_kept)
    vi_ok = all(final[p] == k for p, k in target.items())

    groups = {}
    for (a, b), k in target.items():
        g = group_of(a) if (a, b) in extra_pairs else "VI"
        rec = groups.setdefault(g, {"pairs": 0, "clamped": []})
        if k:
            rec["pairs"] += 1
    for g, pair, k0, k in clamps:
        groups.setdefault(g, {"pairs": 0, "clamped": []})["clamped"].append((pair, k0, k))
    for rec in groups.values():
        rec["clamped"].sort(key=lambda c: c[2] - c[1], reverse=True)

    return {
        "latin_pairs": len(latin_kept),
        "latin_new": sum(1 for a in orig for b in orig if (a, b) in extra_pairs and target[a, b] != 0),
        "latin_ok": latin_ok,
        "vi_ok": vi_ok,
        "vi_letters": len(new),
        "vi_pairs": sum(1 for p, k in target.items() if k and p not in extra_pairs),
        "extra_base": extra_base,
        "groups": groups,
        "clamped": sorted([(p, k0, k) for _, p, k0, k in clamps], key=lambda c: c[2] - c[1], reverse=True),
        "extra_clamped": sorted([(p, k0, k) for g, p, k0, k in clamps if g != "VI"], key=lambda c: c[2] - c[1], reverse=True),
        "zeroed": sum(1 for _, _, _, k in clamps if k == 0),
        "extra_zeroed": sum(1 for g, _, _, k in clamps if g != "VI" and k == 0),
        "join_left": len(join_left),
        "join_right": len(join_right),
        "exceptions": len(exceptions),
    }


def build(weight, vi_dir, ref_dir, out_dir):
    new = TTFont(vi_dir / f"Metropolis-{weight}.otf")
    old = TTFont(find_ref(ref_dir, weight))
    ref = kern_pairs(old, SAMPLE_PAIRS)
    graft_kerning(new, old)
    stats = add_vi_kerning(new)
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
    designed_keys = {a + b for a, b in stats["extra_base"]}
    kept = [p for p in ref if p not in designed_keys]
    sample_ok = all(got[p] == ref[p] for p in kept)
    nonzero_kept = sum(1 for p in kept if ref[p])
    extra_clamped = stats["extra_clamped"]
    print(
        weight,
        "| coverage sorted:", sorted_ok,
        f"| v11 sample pairs match: {sample_ok} ({nonzero_kept} nonzero of {len(kept)} kept; {len(ref) - len(kept)} newly kerned)",
        f"| v11 Latin pairs unchanged: {stats['latin_ok']} ({stats['latin_pairs']}; {stats['latin_new']} newly kerned)",
        f"| VI letters {len(vi) - len(vi_missing)}/{len(vi)}",
        f"missing {''.join(vi_missing)}" if vi_missing else "",
    )
    grp_summary = ", ".join(
        f"{g}:{stats['groups'][g]['pairs']} (clamped {len(stats['groups'][g]['clamped'])})"
        for g in ("T", "F", "P", "quotes", "VI")
        if g in stats["groups"]
    )
    print(
        f"  groups: {grp_summary}"
        f" | class joins L{stats['join_left']}/R{stats['join_right']}, {stats['exceptions']} explicit pairs"
        f" | targets realised: {stats['vi_ok']}"
    )
    print(
        f"  new-group clamps: {len(extra_clamped)} ({stats['extra_zeroed']} to 0)"
        + (": " + ", ".join(f"{p} {k0}→{k}" for p, k0, k in extra_clamped[:10]) if extra_clamped else "")
    )
    return sorted_ok and sample_ok and stats["latin_ok"] and stats["vi_ok"] and not vi_missing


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
