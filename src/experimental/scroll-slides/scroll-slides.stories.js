export default {
  title: "Experimental/Scroll Slides",
  parameters: { layout: "fullscreen" },
};

const COPY = {
  en: {
    kicker: "Culture",
    slides: [
      ["Lion Dance", "Saturday and Sunday", ""],
      ["Lantern Parade", "At sunset", ""],
      ["Dance Competition", "Open to high school teams", "Sign up"],
    ],
  },
  vi: {
    kicker: "Văn hóa",
    slides: [
      ["Múa Lân", "Thứ Bảy và Chủ Nhật", ""],
      ["Rước Đèn", "Lúc hoàng hôn", ""],
      ["Cuộc Thi Múa", "Dành cho các đội trung học", "Ghi danh"],
    ],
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

export const Slides = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `<section class="ls-slides" style="--ls-slides-count:${t.slides.length};--ls-slides-top:0px" aria-label="${t.kicker}">
      <div class="ls-slides-stage">${t.slides
        .map(
          ([title, detail, cta], i) => `
        <figure class="ls-slide" style="--i:${i}">
          <div class="ls-slide-media"><img src="${art(i, 1600, 1200)}" alt="" /></div>
          <figcaption class="ls-slide-caption">
            <p class="ls-slide-kicker">${t.kicker}</p>
            <p class="ls-slide-title">${title}</p>
            <p class="ls-slide-detail">${detail}</p>
          </figcaption>
          ${cta ? `<div class="ls-slide-cta"><a class="ls-btn ls-btn--primary" href="#cta">${cta}</a></div>` : ""}
        </figure>`,
        )
        .join("")}
      </div>
    </section>`;
  },
};
