export default {
  title: "Patterns/Site Footer",
};

const COPY = {
  en: {
    aria: "Footer",
    cols: [
      {
        parent: "Festival",
        links: ["Home", "Attendees", "Activities", "Food & Menu", "Kids Village"],
      },
      {
        parent: "Get Involved",
        links: ["Sponsors", "Fund the Festival", "Vendors", "Volunteer", "Team"],
      },
      {
        parent: "Resources",
        links: ["Season Calendar", "Media Kit", "Blog", "Privacy"],
      },
      {
        parent: "About",
        links: ["Our Story", "History"],
      },
    ],
    meta: "Elk Grove Lunar New Year · Feb 13–14, 2027 · Elk Grove Regional Park",
    hosts: "Co-hosted by Community Partners Advocate of Little Saigon Sacramento (cPALSs) and VACOS.",
  },
  vi: {
    aria: "Chân trang",
    cols: [
      {
        parent: "Lễ hội",
        links: ["Trang chủ", "Khách tham dự", "Hoạt động", "Ẩm thực", "Làng thiếu nhi"],
      },
      {
        parent: "Tham gia",
        links: ["Tài trợ", "Gây quỹ", "Gian hàng", "Tình nguyện", "Ban tổ chức"],
      },
      {
        parent: "Tài liệu",
        links: ["Lịch mùa Tết", "Báo chí", "Bài viết", "Quyền riêng tư"],
      },
      {
        parent: "Giới thiệu",
        links: ["Câu chuyện", "Lịch sử"],
      },
    ],
    meta: "Hội Chợ Tết Elk Grove · 13–14 tháng 2, 2027 · Công viên Elk Grove Regional Park",
    hosts: "Đồng tổ chức bởi Community Partners Advocate of Little Saigon Sacramento (cPALSs) và VACOS.",
  },
};

export const DenseSitemap = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const colsHtml = t.cols
      .map(
        (col) => `
        <div class="ls-footer-col">
          <a class="ls-footer-parent" href="#${col.parent.toLowerCase().replace(/\s+/g, "-")}">${col.parent}</a>
          <div class="ls-footer-sublinks">
            ${col.links.map((l) => `<a href="#${l.toLowerCase().replace(/\s+/g, "-")}">${l}</a>`).join("")}
          </div>
        </div>`,
      )
      .join("");
    return `
      <footer class="ls-footer">
        <nav class="ls-footer-nav" aria-label="${t.aria}">
          ${colsHtml}
        </nav>
        <div class="ls-footer-social" aria-label="Social links">
          <a href="#ig" aria-label="Instagram"><span class="ls-icon ls-icon--instagram" aria-hidden="true"></span></a>
          <a href="#fb" aria-label="Facebook"><span class="ls-icon ls-icon--facebook" aria-hidden="true"></span></a>
          <a href="#yt" aria-label="YouTube"><span class="ls-icon ls-icon--youtube" aria-hidden="true"></span></a>
          <a href="#tt" aria-label="TikTok"><span class="ls-icon ls-icon--tiktok" aria-hidden="true"></span></a>
        </div>
        <p class="ls-footer-meta">${t.meta}</p>
        <p class="ls-footer-meta ls-footer-hosts">${t.hosts}</p>
      </footer>
    `;
  },
};
