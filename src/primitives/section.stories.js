export default {
  title: "Primitives/Section",
};

const COPY = {
  en: {
    h1: "Partner with us",
    lead: "Elk Grove Lunar New Year Tết brings 30,000+ neighbors together for two days of food, lion dance, and community.",
    p1: "Sponsor packages cover direct park costs first, then unlock free family programming.",
    h2: "Open roles",
    p2: "Join a supercommittee for 2027 planning or sign up for a day-of shift.",
    link: "See the full team roster",
  },
  vi: {
    h1: "Đồng hành cùng chúng tôi",
    lead: "Hội Chợ Tết Nguyên Đán Elk Grove quy tụ hơn 30.000 người dân trong hai ngày ẩm thực, múa lân và văn nghệ cộng đồng.",
    p1: "Các gói tài trợ ưu tiên chi phí công viên, sau đó mở rộng chương trình miễn phí cho gia đình.",
    h2: "Vị trí đang tuyển",
    p2: "Tham gia ban tổ chức năm 2027 hoặc đăng ký ca tình nguyện trong ngày lễ hội.",
    link: "Xem danh sách ban tổ chức",
  },
};

export const EditorialSections = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <section class="ls-section">
        <h2 class="ls-section-heading">${t.h1}</h2>
        <p class="ls-lead">${t.lead}</p>
        <p>${t.p1}</p>
      </section>
      <section class="ls-section">
        <h2 class="ls-section-heading">${t.h2}</h2>
        <p class="ls-muted">${t.p2}</p>
        <p><a class="ls-link" href="#team">${t.link}</a></p>
      </section>
    `;
  },
};
