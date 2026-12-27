import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { PAGE_SETTLE_CLASS, PAGE_SETTLE_HEAD } from "./page-settle.js";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

test("the CSS rule turns transitions off on every element while settling", () => {
  const css = read("./page-settle.css");
  assert.match(css, new RegExp(`html\\.${PAGE_SETTLE_CLASS} \\*,\\s*html\\.${PAGE_SETTLE_CLASS} \\*::before,\\s*html\\.${PAGE_SETTLE_CLASS} \\*::after \\{\\s*transition: none !important;`));
  assert.ok(read("../../lsds.css").includes('@import "./experimental/page-settle/page-settle.css";'));
});

// Run the head snippet against a tiny fake page: class on at once, off two frames after
// DOMContentLoaded, on again at pagehide, off two frames after a back-forward-cache pageshow.
test("head snippet: on before paint, off after load, on while leaving, off after Back", () => {
  const classes = new Set();
  const listeners = {};
  const frames = [];
  const ctx = {
    document: {
      documentElement: { classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) } },
      addEventListener: (type, fn) => (listeners["doc:" + type] = fn),
    },
    addEventListener: (type, fn) => (listeners[type] = fn),
    requestAnimationFrame: (fn) => frames.push(fn),
  };
  const flush = () => { while (frames.length) frames.shift()(); };
  vm.runInNewContext(PAGE_SETTLE_HEAD.replace(/^<script>|<\/script>$/g, ""), ctx);
  assert.ok(classes.has(PAGE_SETTLE_CLASS), "set before first paint");
  listeners["doc:DOMContentLoaded"]();
  assert.ok(classes.has(PAGE_SETTLE_CLASS), "still set until frames run");
  flush();
  assert.ok(!classes.has(PAGE_SETTLE_CLASS), "removed after load");
  listeners.pagehide();
  assert.ok(classes.has(PAGE_SETTLE_CLASS), "set when leaving");
  listeners.pageshow({ persisted: false });
  flush();
  assert.ok(classes.has(PAGE_SETTLE_CLASS), "a normal pageshow is the load path");
  listeners.pageshow({ persisted: true });
  flush();
  assert.ok(!classes.has(PAGE_SETTLE_CLASS), "removed after Back");
});

test("sheet and toc drawer close on pagehide", () => {
  for (const f of ["../sheet/sheet.js", "../toc-drawer/toc-drawer.js"]) {
    assert.match(read(f), /closeOnPageHide\(/, f);
  }
});
