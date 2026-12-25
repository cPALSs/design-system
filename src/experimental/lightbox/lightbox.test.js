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
