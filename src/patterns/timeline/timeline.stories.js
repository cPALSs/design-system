export default {
  title: "Patterns/Timeline",
};

const COPY = {
  en: {
    i1When: "2010 · Stockton Blvd",
    i1Title: "Little Saigon Tết Parade",
    i1Body: "Community-hosted New Year procession along Stockton Blvd celebrating Vietnamese Sacramento heritage.",
    i2When: "2012 · Florin & Stockton",
    i2Title: "Little Saigon Weekend",
    i2Body: "Expanded street programming uniting merchant associations, youth groups, and lion dance troupes.",
    i3When: "2026 · Elk Grove",
    i3Title: "Golden Harvest Parade — Little Saigon Krewe",
    i3Body: "Unified cultural contingent marching with ao dai, youth drummers, and bilingual community signage.",
  },
  vi: {
    i1When: "2010 · Đại lộ Stockton Blvd",
    i1Title: "Diễu Hành Tết Little Saigon",
    i1Body: "Đoàn diễu hành mừng Xuân do cộng đồng tổ chức dọc theo Đại lộ Stockton Blvd tôn vinh di sản người Việt Sacramento.",
    i2When: "2012 · Florin & Stockton",
    i2Title: "Cuối Tuần Little Saigon",
    i2Body: "Mở rộng chương trình đường phố kết nối hội thương gia, đoàn thanh thiếu niên và các đội múa lân.",
    i3When: "2026 · Elk Grove",
    i3Title: "Diễu Hành Mùa Gặt Vàng — Little Saigon Krewe",
    i3Body: "Đoàn văn hóa thống nhất với tà áo dài, trống lân thanh thiếu niên và bảng hiệu song ngữ.",
  },
};

export const ParadeHistory = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <ol class="ls-timeline" style="max-width:42rem">
        <li class="ls-timeline-item">
          <p class="ls-timeline-when">${t.i3When}</p>
          <h3 class="ls-timeline-title">${t.i3Title}</h3>
          <p class="ls-timeline-body">${t.i3Body}</p>
        </li>
        <li class="ls-timeline-item">
          <p class="ls-timeline-when">${t.i2When}</p>
          <h3 class="ls-timeline-title">${t.i2Title}</h3>
          <p class="ls-timeline-body">${t.i2Body}</p>
        </li>
        <li class="ls-timeline-item">
          <p class="ls-timeline-when">${t.i1When}</p>
          <h3 class="ls-timeline-title">${t.i1Title}</h3>
          <p class="ls-timeline-body">${t.i1Body}</p>
        </li>
      </ol>
    `;
  },
};
