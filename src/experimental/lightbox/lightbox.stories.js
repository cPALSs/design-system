import { initLightbox } from "./lightbox.js";

export default {
  title: "Experimental/Lightbox",
};

const COPY = {
  en: {
    single: "Open flier",
    singleCaption: "10th Annual Toy Drive Celebration — District 56, Sunday December 6",
    galleryCaption: (i) => `Gallery photo ${i} of 3`,
    share: "Share",
    shareAlt: "Flier preview",
  },
  vi: {
    single: "Mở tờ rơi",
    singleCaption: "Lễ hội Toy Drive thường niên lần thứ 10 — District 56, Chủ nhật 6 tháng 12",
    galleryCaption: (i) => `Ảnh thư viện ${i} trên 3`,
    share: "Chia sẻ",
    shareAlt: "Xem trước tờ rơi",
  },
};

const PALETTE = [
  ["#1f6f5c", "#f4c542"],
  ["#8a2b1f", "#f6e7c1"],
  ["#2d3a7a", "#9fd3c7"],
];

/** Inline SVG placeholder so stories need no image assets. */
function placeholder(i, label) {
  const [bg, fg] = PALETTE[i % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><rect width="1200" height="800" fill="${bg}"/><circle cx="960" cy="200" r="150" fill="${fg}" opacity="0.85"/><text x="80" y="640" font-family="Georgia, serif" font-size="96" fill="${fg}">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const Single = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <button type="button" class="ls-btn ls-btn--secondary"
        data-ls-lightbox
        data-ls-lightbox-src="${placeholder(0, "Flier")}"
        data-ls-lightbox-alt="${t.shareAlt}"
        data-ls-lightbox-caption="${t.singleCaption}">${t.single}</button>
    `;
  },
};

export const Gallery = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const items = [1, 2, 3]
      .map(
        (n) => `
        <a href="${placeholder(n - 1, String(n))}" data-ls-lightbox data-ls-lightbox-group="photos"
           data-ls-lightbox-alt="${t.galleryCaption(n)}" data-ls-lightbox-caption="${t.galleryCaption(n)}"
           style="display:block;width:9rem;aspect-ratio:3/2;border-radius:var(--ls-radius-sm);overflow:hidden">
          <img src="${placeholder(n - 1, String(n))}" alt="" style="display:block;width:100%;height:100%;object-fit:cover" />
        </a>`,
      )
      .join("");
    return `<div style="display:flex;gap:0.75rem;flex-wrap:wrap">${items}</div>`;
  },
};

export const WithActions = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <button type="button" class="ls-btn ls-btn--secondary"
        data-ls-lightbox
        data-ls-lightbox-src="${placeholder(1, "Flier")}"
        data-ls-lightbox-alt="${t.shareAlt}"
        data-ls-lightbox-caption="${t.singleCaption}">${t.single}</button>
    `;
    // Sites add per-item actions (Share, Download, …) through renderChrome.
    initLightbox(wrap, {
      renderChrome: (item, container) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ls-lightbox-action";
        btn.textContent = t.share;
        btn.addEventListener("click", () => {
          navigator.clipboard?.writeText(item.src).catch(() => {});
        });
        container.appendChild(btn);
      },
    });
    return wrap;
  },
};
