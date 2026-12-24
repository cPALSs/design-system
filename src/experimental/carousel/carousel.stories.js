export default {
  title: "Experimental/Carousel",
};

const COPY = {
  en: {
    label: "Festival highlights",
    items: ["Lion dance", "Food court", "Lantern parade", "Kids Village", "Ao dai show"],
    video: "Festival videos",
  },
  vi: {
    label: "Điểm nổi bật của lễ hội",
    items: ["Múa lân", "Khu ẩm thực", "Rước đèn", "Làng Thiếu Nhi", "Trình diễn áo dài"],
    video: "Video lễ hội",
  },
};

const PALETTE = [
  ["#8a2b1f", "#f4c542"],
  ["#1f6f5c", "#f6e7c1"],
  ["#2d3a7a", "#9fd3c7"],
  ["#5b2a6e", "#f4c542"],
];

/** Inline SVG placeholder so stories need no image assets. */
function art(i, w = 1200, h = 1200) {
  const [bg, fg] = PALETTE[i % PALETTE.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 1200 1200" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="1200" fill="${bg}"/><circle cx="600" cy="640" r="${220 + i * 25}" fill="${fg}" opacity="0.85"/><path d="M0 980q300-160 600 0t600 0v220H0z" fill="${fg}" opacity="0.35"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const card = (i, title) => `
  <li class="ls-carousel-item" data-ls-carousel-label="${title}">
    <article class="ls-card" style="padding:0;overflow:hidden;height:100%">
      <img src="${art(i)}" alt="" style="display:block;width:100%;aspect-ratio:4/5;object-fit:cover" />
      <h3 class="ls-card-title" style="margin:0;padding:1rem">${title}</h3>
    </article>
  </li>`;

/** Up to 8 items: dots. */
export const Cards = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `<div class="ls-carousel" data-ls-carousel>
      <ul class="ls-carousel-track" aria-label="${t.label}">${t.items.map((x, i) => card(i, x)).join("")}</ul>
    </div>`;
  },
};

/** More than 8: a progress bar. */
export const ManyCards = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const items = [...t.items, ...t.items, ...t.items];
    return `<div class="ls-carousel" data-ls-carousel>
      <ul class="ls-carousel-track" aria-label="${t.label}">${items.map((x, i) => card(i, x)).join("")}</ul>
    </div>`;
  },
};

/** One at a time, for videos and wide photos. */
export const Single = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const items = t.items
      .map(
        (x, i) => `<li class="ls-carousel-item" data-ls-carousel-label="${x}">
          <img src="${art(i, 1600, 900)}" alt="${x}" style="display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:var(--ls-radius-lg)" />
        </li>`,
      )
      .join("");
    return `<div class="ls-carousel ls-carousel--single" data-ls-carousel style="max-width:44rem;margin:auto">
      <ul class="ls-carousel-track" aria-label="${t.video}">${items}</ul>
    </div>`;
  },
};
