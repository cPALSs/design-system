/**
 * Neutral sample content for the side-by-side lightbox (story and example page): made-up artworks drawn as SVG,
 * no real people, photos or private details. Tall, wide and square pictures, long and short text, one without text.
 */

const SHAPES = [
  // [width, height, background, accent]
  [800, 1100, "#2d3a7a", "#f4c542"],
  [1600, 900, "#1f6f5c", "#f6e7c1"],
  [1000, 1000, "#8a2b1f", "#9fd3c7"],
  [900, 1200, "#3b3054", "#f2a65a"],
  [1400, 800, "#4a5d23", "#e8d8a8"],
];

function art(i, label) {
  const [w, h, bg, fg] = SHAPES[i % SHAPES.length];
  const r = Math.min(w, h) * 0.22;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><circle cx="${w * 0.62}" cy="${h * 0.38}" r="${r}" fill="${fg}" opacity="0.9"/><rect x="${w * 0.12}" y="${h * 0.62}" width="${w * 0.5}" height="${h * 0.12}" rx="${h * 0.04}" fill="${fg}" opacity="0.55"/><text x="${w * 0.08}" y="${h * 0.14}" font-family="Georgia, serif" font-size="${Math.round(Math.min(w, h) * 0.08)}" fill="${fg}">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function badge(bg, fg, letter) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="${bg}"/><text x="100" y="128" text-anchor="middle" font-family="Georgia, serif" font-size="96" fill="${fg}">${letter}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const LONG_EN = [
  "This piece began as a sketch on the back of a bus schedule, worked up over a season of early mornings. The circle is the sun as it clears the rooftops; the long shape below is the river, drawn from memory rather than from the bank.",
  "The painter kept the palette to two colors on purpose, so the picture reads from across a room. Up close, the brush marks show where each layer was scraped back and laid again.",
  "It was first shown in a shared studio, then in a library hallway, and now travels with a small set of companion pieces. The text here runs long on purpose, to show how the column scrolls on its own while the picture and the button stay put.",
  "Notice the fade at the bottom of the text when there is more to read, and that the arrows never sit on top of the words or the picture.",
];
const LONG_VI = [
  "Tác phẩm này bắt đầu từ một bản phác thảo ở mặt sau tờ lịch xe buýt, được hoàn thiện qua một mùa những buổi sáng sớm. Hình tròn là mặt trời vừa lên khỏi mái nhà; hình dài bên dưới là dòng sông, vẽ theo trí nhớ chứ không phải ngồi bên bờ.",
  "Họa sĩ cố ý chỉ dùng hai màu để bức tranh dễ nhìn từ xa. Nhìn gần, nét cọ cho thấy chỗ từng lớp màu được cạo đi rồi phủ lại.",
  "Tranh được trưng bày lần đầu ở một xưởng vẽ chung, rồi ở hành lang thư viện, và nay đi cùng một bộ tranh nhỏ. Phần chữ ở đây cố ý dài để cho thấy cột chữ tự cuộn riêng trong khi hình và nút vẫn đứng yên.",
  "Hãy để ý phần mờ dần ở cuối cột chữ khi còn chữ bên dưới, và các mũi tên không bao giờ nằm đè lên chữ hay hình.",
];

const COPY = {
  en: {
    label: "Sample gallery",
    action: "See the full entry",
    chip: (t) => `<span class="ls-chip">${t}</span>`,
    items: [
      { title: "Morning Over the River", tag: "Watercolor", text: LONG_EN },
      { title: "Long Field", tag: "Gouache", text: ["A wide picture: it is shorter than the room, so picture and text drop together and stay centered top to bottom."] },
      { title: "Red Square Study", tag: "Acrylic", text: ["A square picture with a short note. The label lines up with the top of the picture; the title and text sit on its middle."], logo: true },
      { title: "Night Kitchen", tag: "Oil", text: null },
      { title: "Harvest Road", tag: "Ink", text: ["The last slide: there is no next arrow, and the right arrow key does nothing. It does not loop back to the first."] },
    ],
    alt: (t) => `Sample artwork: ${t}`,
  },
  vi: {
    label: "Bộ sưu tập mẫu",
    action: "Xem trang đầy đủ",
    chip: (t) => `<span class="ls-chip">${t}</span>`,
    items: [
      { title: "Buổi sáng bên sông", tag: "Màu nước", text: LONG_VI },
      { title: "Cánh đồng dài", tag: "Bột màu", text: ["Một bức tranh ngang: thấp hơn khoảng trống nên hình và chữ cùng hạ xuống, luôn nằm giữa theo chiều dọc."] },
      { title: "Nghiên cứu hình vuông đỏ", tag: "Acrylic", text: ["Một bức tranh vuông với ghi chú ngắn. Nhãn thẳng hàng với mép trên của hình; tên và chữ nằm ở giữa hình."], logo: true },
      { title: "Bếp đêm", tag: "Sơn dầu", text: null },
      { title: "Đường mùa gặt", tag: "Mực", text: ["Trang cuối: không có mũi tên tiếp theo, và phím mũi tên phải không làm gì. Trình chiếu không quay lại trang đầu."] },
    ],
    alt: (t) => `Tranh mẫu: ${t}`,
  },
};

/** Items for openAsideLightbox in the page's language. The first slide's text loads after a short delay. */
export function sampleAsideItems(lang = "en") {
  const t = COPY[lang] || COPY.en;
  return t.items.map((it, i) => {
    const html = it.text ? it.text.map((p) => `<p>${p}</p>`).join("") : "";
    return {
      src: art(i, String(i + 1)),
      alt: t.alt(it.title),
      title: it.title,
      tagHtml: t.chip(it.tag),
      ...(it.logo ? { logo: { src: badge("#f6e7c1", "#8a2b1f", "R"), round: true } } : {}),
      ...(i === 0 ? { loadText: () => new Promise((r) => setTimeout(() => r(html), 300)) } : { text: html }),
      action: { href: `#entry-${i + 1}`, label: t.action },
    };
  });
}

export function sampleAsideLabel(lang = "en") {
  return (COPY[lang] || COPY.en).label;
}
