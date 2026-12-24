export default {
  title: "Experimental/Sponsor Photo",
};

const COPY = {
  en: { label: "Our sponsors", tiers: ["Partner", "Silver Sponsor", "Community Sponsor"], view: "View photo" },
  vi: { label: "Nhà tài trợ", tiers: ["Đối tác", "Tài trợ Bạc", "Tài trợ Cộng đồng"], view: "Xem ảnh" },
};
const NAMES = ["Cosumnes CSD", "SMUD", "Little Saigon Market"];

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

const logo = (i) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect y="30" width="100" height="40" rx="8" fill="${PALETTE[i][0]}"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

export const Row = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const items = NAMES.map(
      (name, i) => `<li class="ls-carousel-item" data-ls-carousel-label="${name}">
        <article class="ls-sponsor-photo">
          <button type="button" class="ls-sponsor-photo-media" data-ls-lightbox data-ls-lightbox-group="sponsor-photos"
            data-ls-lightbox-src="${art(i)}" aria-label="${t.view}: ${name}"><img src="${art(i)}" alt="" /></button>
          ${
            i < 2
              ? `<a class="ls-sponsor-badge" href="#sponsor" aria-label="${name}"><img src="${logo(i)}" alt="" /></a>`
              : `<span class="ls-sponsor-badge ls-sponsor-badge--name">${name}</span>`
          }
          <p class="ls-sponsor-photo-tier">${t.tiers[i]}</p>
        </article>
      </li>`,
    ).join("");
    return `<div class="ls-carousel" data-ls-carousel style="--ls-carousel-item:min(86vw, 22rem)">
      <ul class="ls-carousel-track" aria-label="${t.label}">${items}</ul>
    </div>`;
  },
};
