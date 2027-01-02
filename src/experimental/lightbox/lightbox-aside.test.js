import assert from "node:assert/strict";
import { test } from "node:test";
import { __asideTest as t } from "./lightbox-aside.js";

test("title is escaped; tag HTML is kept as given (trusted)", () => {
  assert.equal(t.headHtml({ title: "A <b>&" }), '<span class="ls-lightbox-aside-title">A &lt;b&gt;&amp;</span>');
  assert.match(t.headHtml({ title: "A", tagHtml: "<em>x</em>" }), /<span class="ls-lightbox-aside-tag"><em>x<\/em><\/span>/);
  assert.equal(t.headHtml({ alt: "Fallback" }), '<span class="ls-lightbox-aside-title">Fallback</span>');
});

test("logo: decorative, optional round and background; none without a src", () => {
  assert.equal(t.logoHtml({}), "");
  const html = t.logoHtml({ logo: { src: "/l.png", round: true, bg: "var(--x)", pad: "8%" } });
  assert.match(html, /ls-lightbox-aside-logo ls-lightbox-aside-logo--round/);
  assert.match(html, /alt=""/);
  assert.match(html, /--ls-lightbox-logo-bg:var\(--x\);--ls-lightbox-logo-pad:8%/);
});

test("action is a link with an escaped label; none without an href", () => {
  assert.equal(t.actionHtml({ action: { label: "x" } }), "");
  const html = t.actionHtml({ action: { href: "/p/a?b=1&c=2", label: "See \"full\"" } });
  assert.match(html, /^<a class="ls-btn ls-btn--secondary ls-btn--pill ls-lightbox-aside-action" href="\/p\/a\?b=1&amp;c=2" data-ls-lightbox-action>See &quot;full&quot;<\/a>$/);
});
