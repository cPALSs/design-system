#!/usr/bin/env node
/**
 * lsds — Little Saigon Sacramento Design System CLI
 *
 * Commands:
 *   build [--watch]                   Build dist/ CSS, themes, and JS with esbuild
 *   dev [site...] [--storybook]       Watch DS + run live-overlaid dev servers
 *   check                             Run static guardrails (no hex/rgb, .ls-*, resets, stories+MDX)
 *   sync <site|--all>                 Vendor dist/ into site(s) + write lsds.lock.json (clean tree + check gate);
 *                                     stops if a site's vendored files were edited, unless --discard-site-edits
 *   status                            Compare every site in sites.json against DS HEAD
 *   shots [--only <filter>]           Screenshot Storybook stories across themes, EN/VI, 375/1280 -> .shots/
 */

import { execSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  watch,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { basename, dirname, extname, join, normalize, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");
const SITES_PATH = join(ROOT, "sites.json");

const MIME = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ics": "text/calendar; charset=utf-8",
  ".pdf": "application/pdf",
};

function expandHome(p) {
  if (!p) return p;
  if (p === "~") return homedir();
  if (p.startsWith("~/")) return join(homedir(), p.slice(2));
  return p;
}

function loadSites() {
  const raw = JSON.parse(readFileSync(SITES_PATH, "utf8"));
  const out = {};
  for (const [key, cfg] of Object.entries(raw.sites || {})) {
    out[key] = {
      id: key,
      ...cfg,
      absPath: resolve(expandHome(cfg.path)),
    };
  }
  return out;
}

function listExperimentalNames() {
  const expDir = join(SRC, "experimental");
  if (!existsSync(expDir)) return [];
  return readdirSync(expDir)
    .filter((name) => {
      const full = join(expDir, name);
      if (statSync(full).isDirectory()) return true;
      return name.endsWith(".css") && !name.startsWith("_");
    })
    .map((n) => n.replace(/\.css$/, ""))
    .sort();
}

function listThemeFiles() {
  const themesDir = join(SRC, "themes");
  if (!existsSync(themesDir)) return [];
  return readdirSync(themesDir)
    .filter((f) => f.endsWith(".css"))
    .sort();
}

function listFontFiles() {
  const fontsDir = join(SRC, "fonts");
  if (!existsSync(fontsDir)) return [];
  return readdirSync(fontsDir)
    .filter((f) => [".woff2", ".css"].includes(extname(f)))
    .sort();
}

function sha256File(filePath) {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex").slice(0, 16);
}

function git(cmd, cwd = ROOT) {
  try {
    return execSync(`git ${cmd}`, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch {
    return "";
  }
}

/* ========================= BUILD ========================= */

async function buildOnce() {
  const t0 = performance.now();
  mkdirSync(join(DIST, "themes"), { recursive: true });

  const themeFiles = listThemeFiles();
  const entryCss = join(SRC, "lsds.css");
  const entryJs = join(SRC, "lsds.js");

  const tasks = [];

  if (existsSync(entryCss)) {
    tasks.push(
      esbuild.build({
        entryPoints: [entryCss],
        bundle: true,
        outfile: join(DIST, "lsds.css"),
        logLevel: "silent",
      }),
    );
  }

  for (const tf of themeFiles) {
    tasks.push(
      esbuild.build({
        entryPoints: [join(SRC, "themes", tf)],
        bundle: true,
        outfile: join(DIST, "themes", tf),
        logLevel: "silent",
      }),
    );
  }

  if (existsSync(entryJs)) {
    tasks.push(
      esbuild.build({
        entryPoints: [entryJs],
        bundle: true,
        format: "esm",
        target: ["es2020"],
        outfile: join(DIST, "lsds.js"),
        logLevel: "silent",
      }),
    );
    tasks.push(
      esbuild.build({
        entryPoints: [entryJs],
        bundle: true,
        format: "iife",
        globalName: "LSDS",
        target: ["es2020"],
        outfile: join(DIST, "lsds.iife.js"),
        logLevel: "silent",
      }),
    );
  }

  await Promise.all(tasks);

  // Fonts ship as-is: dist/fonts/metropolis.css references the woff2 next to it.
  const fonts = listFontFiles();
  if (fonts.length > 0) {
    mkdirSync(join(DIST, "fonts"), { recursive: true });
    for (const f of fonts) cpSync(join(SRC, "fonts", f), join(DIST, "fonts", f));
  }

  // Combined themes bundle for convenience (e.g. multi-theme previews)
  if (themeFiles.length > 0) {
    const allCss = themeFiles
      .map((tf) => `/* theme: ${tf} */\n${readFileSync(join(DIST, "themes", tf), "utf8")}`)
      .join("\n");
    writeFileSync(join(DIST, "themes", "all.css"), allCss);
  }

  const manifest = {
    builtAt: new Date().toISOString(),
    commit: git("rev-parse HEAD") || null,
    themes: themeFiles.map((f) => f.replace(/\.css$/, "")),
    experimental: listExperimentalNames(),
    fonts,
  };
  writeFileSync(join(DIST, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

  const ms = Math.round(performance.now() - t0);
  return { ms, manifest };
}

/* ========================= CHECK ========================= */

function walkFiles(dir, predicate, out = []) {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkFiles(full, predicate, out);
    } else if (predicate(full, entry)) {
      out.push(full);
    }
  }
  return out;
}

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

function checkDesignSystem() {
  const errors = [];
  const warnings = [];

  const cssFiles = walkFiles(SRC, (p) => p.endsWith(".css"));

  // 1. No hex / rgb / hsl color literals outside src/themes/
  const colorLiteralRe = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/g;
  for (const file of cssFiles) {
    const rel = relative(ROOT, file);
    if (rel.startsWith("src/themes/")) continue;
    const stripped = stripCssComments(readFileSync(file, "utf8"));
    const lines = stripped.split("\n");
    lines.forEach((line, idx) => {
      // Allow color-mix() with var(...) — only flag literal hex/rgb/hsl
      let m;
      colorLiteralRe.lastIndex = 0;
      while ((m = colorLiteralRe.exec(line)) !== null) {
        errors.push(`[no-color-literal] ${rel}:${idx + 1} contains literal color "${m[0]}" (move to src/themes/ or use var(--ls-*))`);
      }
    });
  }

  // 2. Class prefix (.ls-*) and bare-element-selector checks in primitives, patterns, experimental, tokens
  const scopedDirs = ["src/primitives/", "src/patterns/", "src/experimental/", "src/tokens/"];
  const bareElementRe = /^(?:html|body|div|span|p|a|button|input|select|textarea|label|h[1-6]|ul|ol|li|nav|header|footer|main|section|article|aside|table|thead|tbody|tr|th|td|form|fieldset|legend|dialog|details|summary|img|svg|figure|figcaption|blockquote|hr|code|pre)\b/i;

  for (const file of cssFiles) {
    const rel = relative(ROOT, file);
    if (!scopedDirs.some((d) => rel.startsWith(d))) continue;
    const stripped = stripCssComments(readFileSync(file, "utf8"));
    const lines = stripped.split("\n");
    let braceDepth = 0;
    let inAtRule = false;
    let atRuleDepth = 0;
    let selectorBuf = "";
    let selectorStartLine = 1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (let c = 0; c < line.length; c++) {
        const ch = line[c];
        if (ch === "{") {
          const sel = selectorBuf.trim();
          const isAt = sel.startsWith("@");
          if (isAt) {
            if (/^@(?:layer|media|supports|container|starting-style)\b/.test(sel)) {
              inAtRule = true;
              atRuleDepth = braceDepth + 1;
            }
          } else if (sel && (braceDepth === 0 || (inAtRule && braceDepth === atRuleDepth))) {
            // Check each comma-separated selector (strip :where(...) and :is(...) arguments safely for top-level check)
            const parts = splitTopLevelCommas(sel);
            for (const rawPart of parts) {
              const part = rawPart.trim();
              if (!part) continue;
              // Skip keyframes stops
              if (/^(from|to|\d+%)$/.test(part)) continue;

              // Check class names: every .foo must start with .ls-
              const classMatches = part.match(/\.[a-zA-Z_-][a-zA-Z0-9_-]*/g) || [];
              for (const cls of classMatches) {
                if (!cls.startsWith(".ls-")) {
                  errors.push(`[class-prefix] ${rel}:${selectorStartLine} selector "${part}" uses non-ls class "${cls}"`);
                }
              }

              // Check bare element selectors at top level (not inside :where() and not anchored by .ls- or [data-ls-])
              const noWhere = stripFunctionalPseudo(part, "where");
              if (
                bareElementRe.test(part) &&
                !part.startsWith(":where(") &&
                !part.startsWith(":root") &&
                !/\.ls-|\[data-ls-/.test(noWhere.split(/[\s>+~]/)[0] || "")
              ) {
                errors.push(`[no-bare-element] ${rel}:${selectorStartLine} unscoped element selector "${part}" (wrap in :where() or scope under .ls-*)`);
              }
            }
          }
          braceDepth++;
          selectorBuf = "";
          selectorStartLine = i + 1;
        } else if (ch === "}") {
          braceDepth = Math.max(0, braceDepth - 1);
          if (inAtRule && braceDepth < atRuleDepth) {
            inAtRule = false;
            atRuleDepth = 0;
          }
          selectorBuf = "";
          selectorStartLine = i + 1;
        } else if (ch === ";") {
          selectorBuf = "";
          selectorStartLine = i + 1;
        } else {
          if (!selectorBuf && /\S/.test(ch)) selectorStartLine = i + 1;
          selectorBuf += ch;
        }
      }
      selectorBuf += "\n";
    }
  }

  // 3. Every primitive and pattern must have *.stories.js AND *.mdx
  const primDir = join(SRC, "primitives");
  if (existsSync(primDir)) {
    const primBases = new Set(
      readdirSync(primDir)
        .filter((f) => f.endsWith(".css"))
        .map((f) => f.replace(/\.css$/, "")),
    );
    for (const name of primBases) {
      if (!existsSync(join(primDir, `${name}.stories.js`))) {
        errors.push(`[missing-story] src/primitives/${name}.css is missing ${name}.stories.js`);
      }
      if (!existsSync(join(primDir, `${name}.mdx`))) {
        errors.push(`[missing-mdx] src/primitives/${name}.css is missing ${name}.mdx`);
      }
    }
  }

  const patDir = join(SRC, "patterns");
  if (existsSync(patDir)) {
    for (const entry of readdirSync(patDir)) {
      const full = join(patDir, entry);
      if (!statSync(full).isDirectory()) continue;
      const files = readdirSync(full);
      const hasCss = files.some((f) => f.endsWith(".css"));
      if (!hasCss) continue;
      if (!files.some((f) => f.endsWith(".stories.js"))) {
        errors.push(`[missing-story] src/patterns/${entry}/ is missing a *.stories.js file`);
      }
      if (!files.some((f) => f.endsWith(".mdx"))) {
        errors.push(`[missing-mdx] src/patterns/${entry}/ is missing an *.mdx usage doc`);
      }
    }
  }

  return { errors, warnings };
}

function splitTopLevelCommas(str) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function stripFunctionalPseudo(sel, name) {
  const token = `:${name}(`;
  let out = "";
  let i = 0;
  while (i < sel.length) {
    if (sel.slice(i, i + token.length) === token) {
      let depth = 1;
      i += token.length;
      while (i < sel.length && depth > 0) {
        if (sel[i] === "(") depth++;
        else if (sel[i] === ")") depth--;
        i++;
      }
    } else {
      out += sel[i++];
    }
  }
  return out;
}

/* ========================= SYNC ========================= */

/** Vendored files whose contents no longer match the site's lsds.lock.json, i.e. edited in the site repo. */
function editedVendorFiles(site) {
  const lockPath = join(site.absPath, site.lockFile);
  if (!existsSync(lockPath)) return [];
  const { files = {} } = JSON.parse(readFileSync(lockPath, "utf8"));
  return Object.keys(files).filter((rel) => {
    const file = join(site.absPath, site.vendorDir, rel);
    return existsSync(file) && sha256File(file) !== files[rel];
  });
}

async function runSync(args) {
  const sites = loadSites();
  const targets = args.includes("--all")
    ? Object.keys(sites).filter((k) => sites[k].pilot)
    : args.filter((a) => !a.startsWith("-"));

  if (targets.length === 0) {
    console.error("Usage: lsds sync <site...> | --all");
    process.exit(1);
  }

  // Gate 1: clean git working tree in design-system
  const dirty = git("status --porcelain");
  if (dirty) {
    console.error("Refusing to sync: design-system working tree has uncommitted changes.\nCommit design-system first so lsds.lock.json records a real commit.\n");
    console.error(dirty);
    process.exit(1);
  }

  const headCommit = git("rev-parse HEAD");
  if (!headCommit) {
    console.error("Refusing to sync: design-system has no git commits yet.");
    process.exit(1);
  }

  // Gate 2: static check must pass
  const { errors } = checkDesignSystem();
  if (errors.length > 0) {
    console.error(`Refusing to sync: lsds check failed with ${errors.length} error(s):`);
    for (const e of errors) console.error("  " + e);
    process.exit(1);
  }

  // Gate 3: never copy over edits made inside a site's vendored files (checked for every target first)
  if (!args.includes("--discard-site-edits")) {
    const edited = targets
      .filter((id) => sites[id])
      .map((id) => [id, editedVendorFiles(sites[id])])
      .filter(([, files]) => files.length);
    if (edited.length) {
      console.error("Refusing to sync: these vendored LSDS files were edited in the site repo and would be overwritten:");
      for (const [id, files] of edited) for (const f of files) console.error(`  ${id}: ${sites[id].vendorDir}/${f}`);
      console.error(
        "\nMove those edits into design-system/src first. If they are already there or not wanted, rerun with --discard-site-edits.",
      );
      process.exit(1);
    }
  }

  // Fresh build
  const { ms } = await buildOnce();
  console.log(`Built dist/ in ${ms}ms (commit ${headCommit.slice(0, 7)})`);

  const expList = listExperimentalNames();

  for (const id of targets) {
    const site = sites[id];
    if (!site) {
      console.error(`Unknown site "${id}". Known: ${Object.keys(sites).join(", ")}`);
      process.exit(1);
    }
    if (!existsSync(site.absPath)) {
      console.error(`Site path missing on disk: ${site.absPath}`);
      process.exit(1);
    }

    const vendorPath = join(site.absPath, site.vendorDir);
    mkdirSync(join(vendorPath, "themes"), { recursive: true });

    const filesToCopy = [
      ["lsds.css", "lsds.css"],
      ["lsds.js", "lsds.js"],
      ["lsds.iife.js", "lsds.iife.js"],
    ];
    const themeFile = `${site.theme}.css`;
    if (existsSync(join(DIST, "themes", themeFile))) {
      filesToCopy.push([join("themes", themeFile), join("themes", themeFile)]);
    }
    // Sites that self-host the same files or use another typeface set "fonts": false.
    if (site.fonts !== false) {
      for (const f of listFontFiles()) filesToCopy.push([join("fonts", f), join("fonts", f)]);
    }

    const copiedHashes = {};
    for (const [srcRel, dstRel] of filesToCopy) {
      const from = join(DIST, srcRel);
      const to = join(vendorPath, dstRel);
      if (!existsSync(from)) continue;
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
      copiedHashes[dstRel] = sha256File(to);
    }

    const lock = {
      designSystem: "cPALSs/design-system",
      commit: headCommit,
      shortCommit: headCommit.slice(0, 7),
      syncedAt: new Date().toISOString(),
      theme: site.theme,
      experimental: expList,
      files: copiedHashes,
    };
    writeFileSync(join(site.absPath, site.lockFile), JSON.stringify(lock, null, 2) + "\n");
    const fontNote = site.fonts === false ? " (fonts skipped)" : "";
    console.log(`Synced ${id} (${site.label}) → ${site.vendorDir} @ ${headCommit.slice(0, 7)}${fontNote}`);
  }
}

/* ========================= STATUS ========================= */

function runStatus() {
  const sites = loadSites();
  const head = git("rev-parse HEAD");
  const shortHead = head ? head.slice(0, 7) : "(no commits)";
  console.log(`Design system HEAD: ${shortHead}\n`);
  console.log(
    `${"SITE".padEnd(18)} ${"KIND".padEnd(7)} ${"THEME".padEnd(14)} ${"LOCKED".padEnd(10)} ${"STATE"}`,
  );
  console.log("-".repeat(72));

  for (const site of Object.values(sites)) {
    const lockPath = join(site.absPath, site.lockFile);
    if (!existsSync(site.absPath)) {
      console.log(`${site.id.padEnd(18)} ${site.kind.padEnd(7)} ${site.theme.padEnd(14)} ${"-".padEnd(10)} MISSING ON DISK`);
      continue;
    }
    if (!existsSync(lockPath)) {
      console.log(`${site.id.padEnd(18)} ${site.kind.padEnd(7)} ${site.theme.padEnd(14)} ${"-".padEnd(10)} not synced`);
      continue;
    }
    const lock = JSON.parse(readFileSync(lockPath, "utf8"));
    let state = "unknown";
    if (lock.commit === head) {
      state = "CURRENT";
    } else if (head && lock.commit) {
      const behind = git(`rev-list --count ${lock.commit}..HEAD`);
      state = behind ? `BEHIND (${behind} commit${behind === "1" ? "" : "s"})` : "DIVERGED";
    }
    const edited = editedVendorFiles(site);
    if (edited.length) state += ` + EDITED IN SITE (${edited.join(", ")})`;
    const expNote = lock.experimental?.length ? ` [exp: ${lock.experimental.join(",")}]` : "";
    console.log(
      `${site.id.padEnd(18)} ${site.kind.padEnd(7)} ${site.theme.padEnd(14)} ${(lock.shortCommit || "-").padEnd(10)} ${state}${expNote}`,
    );
  }
}

/* ========================= DEV ========================= */

const LIVE_RELOAD_SNIPPET = `
<script>
(function(){
  if (!window.EventSource) return;
  var es = new EventSource("/__lsds_reload");
  es.onmessage = function(e){ if (e.data === "reload") location.reload(); };
})();
</script>
`;

function safeJoin(base, urlPath) {
  const rel = normalize(decodeURIComponent(urlPath)).replace(/^\/+/, "");
  const abs = resolve(base, rel);
  const rootAbs = resolve(base) + sep;
  if (abs !== resolve(base) && !abs.startsWith(rootAbs)) return null;
  return abs;
}

function startStaticOverlayServer(site, sseClients) {
  const server = createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (urlPath === "/__lsds_reload") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });
      res.write(": connected\n\n");
      sseClients.add(res);
      req.on("close", () => sseClients.delete(res));
      return;
    }

    // Live overlay: /vendor/lsds/* → design-system/dist/*
    const vendorPrefix = `/${site.vendorDir.replace(/^\/+/, "")}/`;
    if (urlPath.startsWith(vendorPrefix)) {
      const subPath = urlPath.slice(vendorPrefix.length);
      const abs = safeJoin(DIST, subPath);
      if (abs && existsSync(abs) && statSync(abs).isFile()) {
        const data = readFileSync(abs);
        const type = MIME[extname(abs).toLowerCase()] || "application/octet-stream";
        res.writeHead(200, {
          "Content-Type": type,
          "Content-Length": data.length,
          "Cache-Control": "no-store",
          "X-LSDS-Overlay": "live",
        });
        res.end(data);
        return;
      }
      res.writeHead(404, { "Cache-Control": "no-store" });
      res.end("LSDS overlay file not found: " + subPath);
      return;
    }

    let abs = safeJoin(site.absPath, urlPath);
    if (!abs) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }
    if (existsSync(abs) && statSync(abs).isDirectory()) {
      abs = join(abs, "index.html");
    }
    if (!existsSync(abs) || !statSync(abs).isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const type = MIME[extname(abs).toLowerCase()] || "application/octet-stream";
    let data = readFileSync(abs);
    if (type.startsWith("text/html")) {
      const html = data.toString("utf8");
      const injected = html.includes("</body>")
        ? html.replace("</body>", `${LIVE_RELOAD_SNIPPET}</body>`)
        : html + LIVE_RELOAD_SNIPPET;
      data = Buffer.from(injected, "utf8");
    }

    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": data.length,
      "Cache-Control": "no-store",
    });
    res.end(data);
  });

  let boundPort = site.devPort;
  let attempts = 0;
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" && attempts < 20) {
      attempts += 1;
      boundPort += 1;
      server.listen(boundPort, "127.0.0.1");
      return;
    }
    console.error(`[${site.id}] server error:`, err.message);
  });
  server.on("listening", () => {
    const note = boundPort !== site.devPort ? ` (requested ${site.devPort} busy)` : "";
    console.log(`[${site.id}] http://127.0.0.1:${boundPort}/${note} (overlay /${site.vendorDir}/* → design-system/dist)`);
  });
  server.listen(boundPort, "127.0.0.1");

  // Watch site's own CSS/JS/HTML for reload too
  try {
    watch(site.absPath, { recursive: true }, (_ev, filename) => {
      if (!filename || filename.startsWith(".git") || filename.startsWith("node_modules")) return;
      broadcastReload(sseClients);
    });
  } catch {
    // Recursive watch best-effort
  }

  return server;
}

let reloadTimer = null;
function broadcastReload(sseClients) {
  if (reloadTimer) clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    for (const res of sseClients) {
      try {
        res.write("data: reload\n\n");
      } catch {
        sseClients.delete(res);
      }
    }
  }, 60);
}

async function runDev(args) {
  const sites = loadSites();
  const withStorybook = args.includes("--storybook");
  const requested = args.filter((a) => !a.startsWith("-"));
  const targetIds = requested.length > 0
    ? requested
    : Object.keys(sites).filter((k) => sites[k].pilot);

  const { ms } = await buildOnce();
  console.log(`[lsds] Initial build finished in ${ms}ms`);

  const sseClients = new Set();
  const children = [];
  const servers = [];

  // Watch design-system/src for <50ms rebuilds
  let buildTimer = null;
  watch(SRC, { recursive: true }, (_ev, filename) => {
    if (!filename || filename.endsWith(".stories.js") || filename.endsWith(".mdx")) return;
    if (buildTimer) clearTimeout(buildTimer);
    buildTimer = setTimeout(async () => {
      try {
        const res = await buildOnce();
        console.log(`[lsds] Rebuilt dist/ in ${res.ms}ms (${filename})`);
        broadcastReload(sseClients);
      } catch (err) {
        console.error("[lsds] Build error:", err.message);
      }
    }, 40);
  });

  for (const id of targetIds) {
    const site = sites[id];
    if (!site) {
      console.error(`Unknown site "${id}". Known: ${Object.keys(sites).join(", ")}`);
      process.exit(1);
    }
    if (!existsSync(site.absPath)) {
      console.warn(`[${id}] Skipped — path not found: ${site.absPath}`);
      continue;
    }

    if (site.kind === "static") {
      servers.push(startStaticOverlayServer(site, sseClients));
    } else if (site.kind === "ssg") {
      console.log(`[${id}] Starting SSG preview on :${site.devPort} with LSDS_DEV=${DIST}`);
      const child = spawn("node", ["scripts/preview.mjs"], {
        cwd: site.absPath,
        env: { ...process.env, PORT: String(site.devPort), LSDS_DEV: DIST },
        stdio: "inherit",
      });
      children.push(child);
    } else if (site.kind === "vite") {
      console.log(`[${id}] Starting Vite dev server on :${site.devPort} with LSDS_DEV=${ROOT}`);
      const child = spawn("npm", ["run", "dev", "--", "--port", String(site.devPort)], {
        cwd: site.absPath,
        env: { ...process.env, LSDS_DEV: ROOT },
        stdio: "inherit",
      });
      children.push(child);
    }
  }

  if (withStorybook) {
    console.log("[storybook] Starting http://localhost:6006");
    const sb = spawn("npm", ["run", "storybook"], {
      cwd: ROOT,
      stdio: "inherit",
    });
    children.push(sb);
  }

  function shutdown() {
    for (const s of servers) s.close();
    for (const c of children) {
      try {
        c.kill("SIGTERM");
      } catch {}
    }
    process.exit(0);
  }
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

/* ========================= SHOTS ========================= */

function findChromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(c)) return c;
  }
  return null;
}

async function runShots(args) {
  const onlyIdx = args.indexOf("--only");
  const onlyFilter = onlyIdx >= 0 ? (args[onlyIdx + 1] || "").toLowerCase() : "";
  const rebuild = args.includes("--rebuild") || !existsSync(join(ROOT, "storybook-static", "index.json"));

  const chromePath = findChromeExecutable();
  if (!chromePath) {
    console.error("Could not find Chrome/Brave executable. Set CHROME_PATH.");
    process.exit(1);
  }

  if (rebuild) {
    console.log("[shots] Building Storybook static bundle...");
    execSync("npm run build-storybook", { cwd: ROOT, stdio: "inherit" });
  }

  const sbDir = join(ROOT, "storybook-static");
  const indexJson = JSON.parse(readFileSync(join(sbDir, "index.json"), "utf8"));
  const entries = Object.values(indexJson.entries || {}).filter(
    (e) => e.type === "story" && (!onlyFilter || e.id.toLowerCase().includes(onlyFilter) || e.title.toLowerCase().includes(onlyFilter)),
  );

  if (entries.length === 0) {
    console.log("[shots] No matching stories found.");
    return;
  }

  // Serve storybook-static on an ephemeral port
  const sbServer = createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    let abs = safeJoin(sbDir, urlPath);
    if (!abs) {
      res.writeHead(403);
      res.end();
      return;
    }
    if (existsSync(abs) && statSync(abs).isDirectory()) abs = join(abs, "index.html");
    if (!existsSync(abs) || !statSync(abs).isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    const type = MIME[extname(abs).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    res.end(readFileSync(abs));
  });

  await new Promise((r) => sbServer.listen(0, "127.0.0.1", r));
  const port = sbServer.address().port;
  const baseUrl = `http://127.0.0.1:${port}`;

  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: chromePath, headless: true });

  const shotsRoot = join(ROOT, ".shots");
  mkdirSync(shotsRoot, { recursive: true });

  const matrix = [
    { theme: "vermillion", scheme: "dark", label: "EGLNY Dark" },
    { theme: "caphe", scheme: "light", label: "Portal Light" },
    { theme: "midtown", scheme: "light", label: "LSS Paper" },
  ];
  const langs = ["en", "vi"];
  const viewports = [
    { width: 375, height: 812, tag: "375" },
    { width: 1280, height: 900, tag: "1280" },
  ];

  const grouped = new Map();
  const page = await browser.newPage();

  try {
    for (const story of entries) {
      const groupSlug = story.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const outDir = join(shotsRoot, groupSlug);
      mkdirSync(outDir, { recursive: true });
      if (!grouped.has(groupSlug)) grouped.set(groupSlug, { title: story.title, shots: [] });

      for (const m of matrix) {
        for (const lang of langs) {
          for (const vp of viewports) {
            await page.setViewportSize({ width: vp.width, height: vp.height });
            const globals = `theme:${m.theme};scheme:${m.scheme};locale:${lang}`;
            const url = `${baseUrl}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story&globals=${encodeURIComponent(globals)}`;
            await page.goto(url, { waitUntil: "networkidle" });
            await page.waitForTimeout(120);
            const fileName = `${story.id}__${m.theme}-${m.scheme}__${lang}__${vp.tag}.png`;
            const filePath = join(outDir, fileName);
            await page.screenshot({ path: filePath, fullPage: true });
            grouped.get(groupSlug).shots.push({
              story: story.name,
              file: fileName,
              theme: m.label,
              lang: lang.toUpperCase(),
              vp: `${vp.width}px`,
            });
          }
        }
      }
      console.log(`[shots] Captured ${story.id} (${matrix.length * langs.length * viewports.length} shots)`);
    }
  } finally {
    await browser.close();
    sbServer.close();
  }

  // Write per-component contact sheets + master index
  const indexLinks = [];
  for (const [slug, group] of grouped) {
    const cards = group.shots
      .map(
        (s) =>
          `<figure style="margin:0;background:#18181b;padding:8px;border-radius:8px;border:1px solid #27272a">` +
          `<figcaption style="font:600 12px/1.4 system-ui;color:#e4e4e7;margin-bottom:6px">${s.story} · ${s.theme} · ${s.lang} · ${s.vp}</figcaption>` +
          `<img src="${s.file}" style="max-width:100%;height:auto;display:block;border-radius:4px;border:1px solid #3f3f46" loading="lazy" />` +
          `</figure>`,
      )
      .join("\n");
    const sheetHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${group.title} — LSDS Shots</title></head>` +
      `<body style="margin:0;padding:24px;background:#09090b;color:#f4f4f5;font-family:system-ui,sans-serif">` +
      `<p><a href="../index.html" style="color:#fbbf24">← All components</a></p>` +
      `<h1>${group.title}</h1>` +
      `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px">${cards}</div>` +
      `</body></html>`;
    writeFileSync(join(shotsRoot, slug, "index.html"), sheetHtml);
    indexLinks.push(`<li><a href="${slug}/index.html" style="color:#fbbf24">${group.title}</a> (${group.shots.length} shots)</li>`);
  }

  const masterHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>LSDS Contact Sheets</title></head>` +
    `<body style="margin:0;padding:24px;background:#09090b;color:#f4f4f5;font-family:system-ui,sans-serif">` +
    `<h1>Little Saigon Design System — Contact Sheets</h1>` +
    `<p>Generated ${new Date().toISOString()}</p><ul>${indexLinks.join("\n")}</ul></body></html>`;
  writeFileSync(join(shotsRoot, "index.html"), masterHtml);
  console.log(`[shots] Contact sheets written to ${join(shotsRoot, "index.html")}`);
}

/* ========================= ENTRY ========================= */

const [cmd, ...rest] = process.argv.slice(2);

switch (cmd) {
  case "build": {
    const res = await buildOnce();
    console.log(`Built dist/ in ${res.ms}ms (${res.manifest.themes.length} theme(s))`);
    break;
  }
  case "check": {
    const { errors, warnings } = checkDesignSystem();
    for (const w of warnings) console.warn("WARN:", w);
    if (errors.length > 0) {
      console.error(`lsds check failed (${errors.length} error(s)):`);
      for (const e of errors) console.error("  " + e);
      process.exit(1);
    }
    const res = await buildOnce();
    console.log(`lsds check passed (0 errors; built dist/ in ${res.ms}ms)`);
    break;
  }
  case "dev": {
    await runDev(rest);
    break;
  }
  case "sync": {
    await runSync(rest);
    break;
  }
  case "status": {
    runStatus();
    break;
  }
  case "shots": {
    await runShots(rest);
    break;
  }
  default: {
    console.log(`lsds — Little Saigon Sacramento Design System CLI

Usage:
  node tools/lsds.mjs build
  node tools/lsds.mjs dev [site...] [--storybook]
  node tools/lsds.mjs check
  node tools/lsds.mjs sync <site...|--all>
  node tools/lsds.mjs status
  node tools/lsds.mjs shots [--only <filter>] [--rebuild]`);
    if (cmd) process.exit(1);
  }
}
