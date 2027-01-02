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
    person: "Thảo Vy",
    viewPhoto: (n) => `View ${n}'s photo larger`,
    org: "Lãng Du Band",
    viewLogo: (n) => `View ${n} logo larger`,
  },
  vi: {
    single: "Mở tờ rơi",
    singleCaption: "Lễ hội Toy Drive thường niên lần thứ 10 — District 56, Chủ nhật 6 tháng 12",
    galleryCaption: (i) => `Ảnh thư viện ${i} trên 3`,
    share: "Chia sẻ",
    shareAlt: "Xem trước tờ rơi",
    person: "Thảo Vy",
    viewPhoto: (n) => `Xem ảnh lớn của ${n}`,
    org: "Ban Nhạc Lãng Du",
    viewLogo: (n) => `Xem logo lớn của ${n}`,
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

const MAGNIFIER = `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M10.5 8v5M8 10.5h5"/></g></svg>`;

/** A wide "full original" and its square crop, so the zoom shows a crop growing into the whole picture. */
function portrait(w, h, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="800" fill="#2d3a7a"/><rect x="0" y="560" width="1200" height="240" fill="#1f6f5c"/><circle cx="600" cy="330" r="150" fill="#f4c542"/><rect x="470" y="470" width="260" height="330" rx="120" fill="#f4c542"/><text x="40" y="90" font-family="Georgia, serif" font-size="64" fill="#9fd3c7">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Profile photo: round cover crop, full original in the viewer, magnifier chip on the rim. */
export const ProfilePhoto = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <a class="ls-lightbox-thumb ls-lightbox-thumb--round" style="width:8.5rem;height:8.5rem"
         href="${portrait(1200, 800, "full original")}" data-ls-lightbox
         data-ls-lightbox-alt="${t.person}" data-ls-lightbox-caption="${t.person}"
         aria-label="${t.viewPhoto(t.person)}">
        <img src="${portrait(400, 400, "")}" alt="" width="400" height="400" />
        <span class="ls-lightbox-chip" aria-hidden="true">${MAGNIFIER}</span>
      </a>
    `;
  },
};

/** Logo or flyer in a rounded frame. */
export const FramedLogo = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <a class="ls-lightbox-thumb" style="width:10rem;aspect-ratio:4/5"
         href="${placeholder(2, t.org)}" data-ls-lightbox
         data-ls-lightbox-alt="${t.org}" data-ls-lightbox-caption="${t.org}"
         aria-label="${t.viewLogo(t.org)}">
        <img src="${placeholder(2, t.org)}" alt="" />
        <span class="ls-lightbox-chip" aria-hidden="true">${MAGNIFIER}</span>
      </a>
    `;
  },
};

/** Off-centre crop: the thumbnail is a separate cropped file; data-ls-lightbox-crop says where it sits in the original. */
export const CroppedPortrait = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    // The crop file: a 360×360 square starting 520px from the left, 120px down, of the 1200×800 original.
    const full = portrait(1200, 800, "full original");
    const crop = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="520 120 360 360"><image href="${full}" width="1200" height="800"/></svg>`,
    )}`;
    return `
      <a class="ls-lightbox-thumb ls-lightbox-thumb--round" style="width:8.5rem;height:8.5rem"
         href="${full}" data-ls-lightbox data-ls-lightbox-crop="0.4333 0.15 0.3 0.45"
         data-ls-lightbox-alt="${t.person}" data-ls-lightbox-caption="${t.person}"
         aria-label="${t.viewPhoto(t.person)}">
        <img src="${crop}" alt="" width="400" height="400" />
        <span class="ls-lightbox-chip" aria-hidden="true">${MAGNIFIER}</span>
      </a>
    `;
  },
};

/** Side by side: picture and text together (openAsideLightbox). Neutral sample artworks, no real people. */
export const SideBySide = {
  render: (_args, { globals }) => {
    const lang = globals.locale === "vi" ? "vi" : "en";
    const wrap = document.createElement("div");
    wrap.innerHTML = `<button type="button" class="ls-btn ls-btn--secondary">${lang === "vi" ? "Xem trình chiếu" : "Play slideshow"}</button>`;
    const button = wrap.querySelector("button");
    button.addEventListener("click", async () => {
      const [{ openAsideLightbox }, { sampleAsideItems, sampleAsideLabel }] = await Promise.all([import("./lightbox-aside.js"), import("./lightbox-aside.samples.js")]);
      openAsideLightbox(sampleAsideItems(lang), 0, { trigger: button, label: sampleAsideLabel(lang) });
    });
    return wrap;
  },
};
