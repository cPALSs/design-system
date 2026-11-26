export default {
  title: "Experimental/TOC Drawer",
  tags: ["experimental"],
  parameters: {
    layout: "fullscreen",
    docs: { story: { inline: false, height: "560px" } },
  },
  globals: { viewport: { value: "mobile375", isRotated: false } },
};

const COPY = {
  en: {
    toc: "On this page",
    sections: [
      "Steering committee",
      "Festival operations",
      "Sponsorship & partnerships",
      "Vendor row",
      "Stage schedule",
      "Day-of volunteers",
      "Accessibility & parking",
    ],
    body:
      "Each section receives scroll-margin alignment and a heading permalink button. On phones, tap the round button in the bottom-right corner to open the contents drawer, then pick a section to jump straight to it.",
  },
  vi: {
    toc: "Trên trang này",
    sections: [
      "Ban Điều Hành",
      "Vận hành Lễ Hội",
      "Tài trợ & Đối tác",
      "Khu gian hàng",
      "Lịch sân khấu",
      "Tình nguyện viên ngày hội",
      "Lối đi cho người khuyết tật & đậu xe",
    ],
    body:
      "Mỗi mục tự động căn lề khi cuộn và có nút sao chép liên kết tiêu đề. Trên điện thoại, bấm nút tròn ở góc dưới bên phải để mở mục lục, rồi chọn mục muốn xem để nhảy thẳng tới đó.",
  },
};

const render = (_args, { globals }) => {
  const t = COPY[globals.locale] || COPY.en;
  const ids = t.sections.map((_, i) => `drawer-sec-${i + 1}`);
  return `
    <div class="ls-doc-layout" data-ls-toc-drawer>
      <nav class="ls-doc-toc" data-ls-toc aria-label="${t.toc}">
        <p class="ls-doc-toc-label">${t.toc}</p>
        ${t.sections
          .map((s, i) => `<a class="ls-doc-toc-link" href="#${ids[i]}" data-toc-target="${ids[i]}">${s}</a>`)
          .join("")}
      </nav>
      <div class="ls-doc-main">
        ${t.sections
          .map(
            (s, i) => `
          <section class="ls-doc-section" id="${ids[i]}">
            <h2 class="ls-section-heading" id="${ids[i]}-h">${s}</h2>
            <p>${t.body}</p>
            <p>${t.body}</p>
          </section>`,
          )
          .join("")}
      </div>
    </div>
  `;
};

export const Closed = { render };

export const Open = {
  render,
  play: async ({ canvasElement }) => {
    for (let i = 0; i < 20; i++) {
      const fab = canvasElement.querySelector(".ls-toc-fab");
      if (fab) {
        fab.click();
        return;
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  },
};

export const Desktop = {
  name: "Desktop (rail, no FAB)",
  render,
  globals: { viewport: { value: "desktop1280", isRotated: false } },
};
