export default {
  title: "Primitives/Card",
};

const COPY = {
  en: {
    c1Title: "Vendor booths",
    c1Body: "Apply for a food, craft, or nonprofit table at Elk Grove Regional Park.",
    c1Cta: "See booth options",
    c2Title: "Custom Zones",
    c2Body: "Sponsor a named corner on the festival map with your brand and programming.",
    c2Cta: "Explore Custom Zones",
  },
  vi: {
    c1Title: "Gian hàng hội chợ",
    c1Body: "Đăng ký gian hàng ẩm thực, thủ công mỹ nghệ hoặc tổ chức cộng đồng tại Công viên Elk Grove.",
    c1Cta: "Xem các loại gian hàng",
    c2Title: "Khu vực riêng (Custom Zones)",
    c2Body: "Tài trợ một góc mang tên thương hiệu trên bản đồ lễ hội cùng hoạt động riêng.",
    c2Cta: "Tìm hiểu Custom Zones",
  },
};

export const Grid = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-card-grid-wrap">
        <div class="ls-card-grid">
          <div class="ls-card ls-card--interactive">
            <h3 class="ls-card-title">${t.c1Title}</h3>
            <p class="ls-card-body">${t.c1Body}</p>
            <div class="ls-card-cta">
              <a class="ls-btn ls-btn--secondary" href="#booths">${t.c1Cta}</a>
            </div>
          </div>
          <div class="ls-card ls-card--interactive">
            <h3 class="ls-card-title">${t.c2Title}</h3>
            <p class="ls-card-body">${t.c2Body}</p>
            <div class="ls-card-cta">
              <a class="ls-btn ls-btn--tertiary" href="#zones">${t.c2Cta}</a>
            </div>
          </div>
        </div>
      </div>
    `;
  },
};
