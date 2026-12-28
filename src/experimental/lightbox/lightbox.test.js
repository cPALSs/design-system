import assert from "node:assert/strict";
import { test } from "node:test";
import { __lightboxTest as t, configureLightbox } from "./lightbox.js";

const trigger = (data = {}) => ({ dataset: data, querySelector: () => null });

test("crop keyframes land the crop exactly on the thumbnail", () => {
  // Full image shown at 1000×800 at (100,50); the crop is its centre-right square.
  const to = { left: 100, top: 50, width: 1000, height: 800 };
  const thumb = { rect: { left: 20, top: 30, width: 100, height: 100 }, radius: 50, crop: { x: 0.5, y: 0.25, w: 0.4, h: 0.5 } };
  const [from, end] = t.cropKeyframes(to, thumb, 0);
  const m = from.transform.match(/translate\(([-\d.]+)px, ([-\d.]+)px\) scale\(([-\d.]+)\)/).map(Number);
  const [, dx, dy, s] = m;
  assert.equal(s, 0.25); // 400px of crop → 100px thumbnail
  const ins = from.clipPath.match(/inset\(([-\d.]+)px ([-\d.]+)px ([-\d.]+)px ([-\d.]+)px round ([-\d.]+)px\)/).slice(1).map(Number);
  const [top, right, bottom, left, r] = ins;
  // Visible box after the transform (origin = image centre) must equal the thumbnail box.
  const cx = to.left + to.width / 2, cy = to.top + to.height / 2;
  const map = (x, y) => [cx + dx + s * (x - cx), cy + dy + s * (y - cy)];
  const [x0, y0] = map(to.left + left, to.top + top);
  const [x1, y1] = map(to.left + to.width - right, to.top + to.height - bottom);
  for (const [a, b] of [[x0, 20], [y0, 30], [x1, 120], [y1, 130]]) assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`);
  assert.equal(r * s, 50); // a circle stays a circle
  assert.equal(end.transform, "translate(0px, 0px) scale(1)");
});

test("crop attribute parses fractions and rejects junk", () => {
  assert.deepEqual(t.cropFromAttr(trigger({ lsLightboxCrop: "0.1 0.2 0.3 0.4" })), { x: 0.1, y: 0.2, w: 0.3, h: 0.4 });
  assert.equal(t.cropFromAttr(trigger({ lsLightboxCrop: "a b" })), null);
  assert.equal(t.cropFromAttr(trigger({})), null);
});

test("per-trigger view file wins over the site option; default is the full file", () => {
  assert.equal(t.viewSrcFor("/a.jpg", {}), "/a.jpg");
  configureLightbox({ viewSrc: (f) => f.replace(".jpg", ".view.webp") });
  assert.equal(t.viewSrcFor("/a.jpg", {}), "/a.view.webp");
  assert.equal(t.viewSrcFor("/a.jpg", { view: "/a.1600.webp" }), "/a.1600.webp");
  configureLightbox({ viewSrc: null });
});

test("a cropped trigger never previews its thumbnail", () => {
  assert.equal(t.previewSrcFor({ thumb: "/a.236.webp" }, trigger({ lsLightboxCrop: "0 0 0.5 0.5" }), "/a.full.jpg", "/a.view.webp"), "");
  assert.equal(t.previewSrcFor({ thumb: "/a.236.webp" }, trigger({}), "/a.full.jpg", "/a.view.webp"), "/a.236.webp");
});

test("a gallery item does not borrow the opening trigger's picture (trigger href counts as its file)", () => {
  const img = { currentSrc: "/img/main.640.webp", getAttribute: () => "/img/main.640.webp" };
  const opener = { tagName: "A", dataset: {}, getAttribute: (n) => (n === "href" ? "/img/main.webp" : null), querySelector: () => img };
  assert.equal(t.triggerMatchesItem(opener, "/img/main.webp"), true);
  assert.equal(t.triggerMatchesItem(opener, "/img/second.webp"), false);
  // The opening item still opens on the picture already on the page.
  assert.equal(t.previewSrcFor({ src: "/img/main.webp" }, opener, "/img/main.webp", "/img/main.1600.webp"), "/img/main.640.webp");
  // Another item: its own thumbnail if it has one, never the opener's.
  assert.equal(t.previewSrcFor({ src: "/img/second.webp" }, opener, "/img/second.webp", "/img/second.1600.webp"), "");
  assert.equal(
    t.previewSrcFor({ src: "/img/second.webp", thumb: "/img/second.640.webp" }, opener, "/img/second.webp", "/img/second.1600.webp"),
    "/img/second.640.webp",
  );
});

test("prev / next keeps the current picture until the next is loaded; quick presses land on the last one asked for", () => {
  const made = [];
  const saved = globalThis.Image;
  globalThis.Image = class {
    constructor() { this.listeners = {}; made.push(this); }
    addEventListener(type, fn) { this.listeners[type] = fn; }
    set src(v) { this._src = v; }
    get src() { return this._src; }
    get complete() { return false; }
  };
  try {
    const items = ["a", "b", "c", "d"].map((n) => ({ src: `/img/${n}.webp` }));
    const parts = { session: { items, index: 0, trigger: null, pending: null }, loading: null };
    t.step(parts, 1);
    assert.equal(parts.session.index, 0, "still on the current picture while the next loads");
    assert.equal(parts.session.pending.index, 1);
    assert.equal(made.at(-1).src, "/img/b.webp");
    t.step(parts, 1);
    t.step(parts, 1);
    assert.equal(parts.session.index, 0);
    assert.equal(parts.session.pending.index, 3, "three presses from 0 aim at 3");
    assert.equal(made.at(-1).src, "/img/d.webp");
    t.step(parts, -1);
    assert.equal(parts.session.pending.index, 2);
  } finally {
    globalThis.Image = saved;
  }
});
