import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./icon.css", import.meta.url), "utf8");
const si = JSON.parse(readFileSync(new URL("./simple-icons.json", import.meta.url), "utf8"));

const maskPath = (name) => {
  const m = css.match(new RegExp(`\\.ls-icon--${name} \\{\\s*--ls-icon-mask: url\\("data:image/svg\\+xml,([^"]+)"\\)`));
  return m && decodeURIComponent(m[1]).match(/<path d='([^']+)'/)?.[1];
};

test("Simple Icons record names its package, version and license", () => {
  assert.equal(si.package, "simple-icons");
  assert.match(si.version, /^\d+\.\d+\.\d+$/);
  assert.equal(si.license, "CC0-1.0");
});

test("each brand mask is the unmodified Simple Icons path", () => {
  for (const [name, { path }] of Object.entries(si.icons)) {
    assert.equal(maskPath(name), path, name);
  }
});

test("existing social class names are kept", () => {
  for (const name of ["instagram", "facebook", "youtube", "tiktok", "link"]) {
    assert.ok(css.includes(`.ls-icon--${name} {`), name);
  }
});

test("brand masks use the 24x24 Simple Icons viewBox and a solid fill", () => {
  for (const name of Object.keys(si.icons)) {
    const m = css.match(new RegExp(`\\.ls-icon--${name} \\{\\s*--ls-icon-mask: url\\("([^"]+)"`));
    const svg = decodeURIComponent(m[1]);
    assert.match(svg, /viewBox='0 0 24 24' fill='black'/, name);
  }
});
