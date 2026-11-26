export default {
  title: "Patterns/Doc Layout",
  parameters: { layout: "fullscreen" },
};

const COPY = {
  en: {
    toc: "On this page",
    s1: "Steering committee",
    s2: "Festival operations",
    s3: "Sponsorship & partnerships",
    s4: "Day-of volunteers",
    body: "Each section receives scroll-margin alignment, automatic heading permalink buttons (#), and desktop sticky TOC tracking.",
  },
  vi: {
    toc: "Trên trang này",
    s1: "Ban Điều Hành",
    s2: "Vận hành Lễ Hội",
    s3: "Tài trợ & Đối tác",
    s4: "Tình nguyện viên ngày hội",
    body: "Mỗi mục tự động căn lề cuộn, thêm nút sao chép liên kết tiêu đề (#) và đồng bộ mục lục bên trái trên màn hình lớn.",
  },
};

const render = (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-doc-layout">
        <nav class="ls-doc-toc" data-ls-toc aria-label="${t.toc}">
          <p class="ls-doc-toc-label">${t.toc}</p>
          <a class="ls-doc-toc-link ls-is-active" href="#sec-steering" data-toc-target="sec-steering">${t.s1}</a>
          <a class="ls-doc-toc-link" href="#sec-ops" data-toc-target="sec-ops">${t.s2}</a>
          <a class="ls-doc-toc-link" href="#sec-sponsors" data-toc-target="sec-sponsors">${t.s3}</a>
          <a class="ls-doc-toc-link" href="#sec-volunteers" data-toc-target="sec-volunteers">${t.s4}</a>
        </nav>
        <div class="ls-doc-main">
          <section class="ls-doc-section" id="sec-steering">
            <h2 class="ls-section-heading" id="sec-steering-h">${t.s1}</h2>
            <p>${t.body}</p>
          </section>
          <section class="ls-doc-section" id="sec-ops">
            <h2 class="ls-section-heading" id="sec-ops-h">${t.s2}</h2>
            <p>${t.body}</p>
          </section>
          <section class="ls-doc-section" id="sec-sponsors">
            <h2 class="ls-section-heading" id="sec-sponsors-h">${t.s3}</h2>
            <p>${t.body}</p>
          </section>
          <section class="ls-doc-section" id="sec-volunteers">
            <h2 class="ls-section-heading" id="sec-volunteers-h">${t.s4}</h2>
            <p>${t.body}</p>
          </section>
        </div>
      </div>
    `;
};

export const WithStickyToc = {
  name: "Desktop (sticky TOC)",
  render,
  globals: { viewport: { value: "desktop1280", isRotated: false } },
};

export const Mobile = {
  name: "Mobile (TOC hidden)",
  render,
  globals: { viewport: { value: "mobile375", isRotated: false } },
};
