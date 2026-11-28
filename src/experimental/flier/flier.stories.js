import { initFliers } from "./flier.js";

export default {
  title: "Experimental/Flier",
};

const COPY = {
  en: {
    title: "Spring Showcase",
    alt: "Spring showcase flier preview",
    caption: "Spring Showcase — Saturday, March 14",
  },
  vi: {
    title: "Triển lãm mùa xuân",
    alt: "Xem trước tờ rơi triển lãm mùa xuân",
    caption: "Triển lãm mùa xuân — Thứ Bảy, 14 tháng 3",
  },
};

const PALETTE = ["#1f6f5c", "#8a2b1f", "#2d3a7a"];

/** Portrait SVG placeholder (1080 × 1334, like a real flier). A white block marks where a QR code would sit. */
function placeholder(i, label) {
  const bg = PALETTE[i % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1334" viewBox="0 0 1080 1334"><rect width="1080" height="1334" fill="${bg}"/><text x="90" y="260" font-family="Georgia, serif" font-size="110" fill="#f4c542">${label}</text><rect x="108" y="1000" width="240" height="233" rx="8" fill="#ffffff"/><rect x="140" y="1032" width="176" height="170" fill="#000000"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const figureHtml = (t, { qr }) => `
  <figure class="ls-flier" data-ls-flier-title="${t.title}">
    <a class="ls-flier-open" href="${placeholder(0, "Flier")}"
       data-ls-flier-alt="${t.alt}" data-ls-flier-caption="${t.caption}">
      <img class="ls-flier-img" src="${placeholder(0, "Flier")}" alt="${t.alt}" width="1080" height="1334" />
    </a>${
      qr
        ? `
    <a class="ls-flier-qr" href="https://example.org/register" target="_blank" rel="noopener"
       style="--ls-flier-qr-x:10.1%;--ls-flier-qr-y:75.1%;--ls-flier-qr-w:22.2%;--ls-flier-qr-h:17.5%"
       aria-label="${t.qrLabel}"></a>`
        : ""
    }
  </figure>`;

function mount(html) {
  const wrap = document.createElement("div");
  wrap.style.maxWidth = "28rem";
  wrap.innerHTML = html;
  initFliers(wrap);
  return wrap;
}

export const Default = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return mount(figureHtml(t, { qr: false }));
  },
};

export const WithQrHotspot = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const qrLabel = globals.locale === "vi" ? "Quét mã QR để đăng ký" : "Scan QR code to register";
    return mount(figureHtml({ ...t, qrLabel }, { qr: true }));
  },
};
