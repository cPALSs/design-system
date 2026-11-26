export default {
  title: "Primitives/Prose",
  parameters: { layout: "padded" },
};

const COPY = {
  en: {
    h1: "Volunteer handbook",
    lead: "Everything you need before your first shift at the festival.",
    intro:
      'Thank you for signing up as a <strong>festival volunteer</strong>. Each shift runs about <em>two hours</em>, and a lead will walk you through your station on site. See the <a href="#">frequently asked questions</a> if anything is unclear.',
    h2a: "Before you arrive",
    arrive: "Please arrive 15 minutes early so you have time to check in and pick up your vest.",
    bring: ["Bring a refillable water bottle", "Wear closed-toe shoes"],
    checkin: "Check in at the volunteer tent",
    checkinSub: ["Show the QR code on your phone", "Pick up your vest and name badge"],
    h3a: "Check-in steps",
    steps: [
      "Find the volunteer tent near the main entrance",
      "Show your QR code to the check-in desk",
      "Meet the lead for your shift",
    ],
    h3b: "Shift times",
    th: ["Shift", "Time", "Lead team"],
    rows: [
      ["Setup", "7:00–9:00am", "Logistics"],
      ["Festival", "9:00am–5:00pm", "Vendor row"],
      ["Cleanup", "5:00–7:00pm", "Logistics"],
    ],
    h4: "Parking",
    parking: "Volunteer parking is behind the main stage. Leave your parking pass on the dashboard.",
    quote: "Volunteers are the reason this festival happens every year.",
    cite: "— Festival steering committee",
    h2b: "Contact",
    dl: [
      ["Volunteer desk", "volunteers@example.org"],
      ["Emergencies on festival day", "Call 911 first, then tell your shift lead."],
    ],
    h3c: "For staff",
    staff: "The shift roster lives at <code>/admin/roster</code>. Refresh the vendored design system with:",
    updated: "Last updated by the festival operations team.",
  },
  vi: {
    h1: "Cẩm nang Tình nguyện viên",
    lead: "Tất cả những gì anh chị cần biết trước ca làm đầu tiên tại lễ hội.",
    intro:
      'Cảm ơn anh chị đã đăng ký làm <strong>tình nguyện viên lễ hội</strong>. Mỗi ca kéo dài khoảng <em>hai tiếng</em>, và trưởng nhóm sẽ hướng dẫn anh chị tận nơi. Xem thêm <a href="#">câu hỏi thường gặp</a> nếu có gì chưa rõ.',
    h2a: "Trước khi tới",
    arrive: "Xin anh chị tới sớm 15 phút để kịp check-in và nhận áo vest.",
    bring: ["Mang theo bình nước", "Mang giày kín mũi"],
    checkin: "Check-in tại lều tình nguyện viên",
    checkinSub: ["Đưa mã QR trên điện thoại", "Nhận áo vest và thẻ tên"],
    h3a: "Các bước check-in",
    steps: [
      "Tìm lều tình nguyện viên gần cổng chính",
      "Đưa mã QR cho bàn check-in",
      "Gặp trưởng nhóm của ca mình",
    ],
    h3b: "Giờ làm việc",
    th: ["Ca", "Giờ", "Nhóm phụ trách"],
    rows: [
      ["Dựng lều", "7:00–9:00am", "Hậu cần"],
      ["Lễ hội", "9:00am–5:00pm", "Khu gian hàng"],
      ["Dọn dẹp", "5:00–7:00pm", "Hậu cần"],
    ],
    h4: "Đậu xe",
    parking: "Bãi đậu xe cho tình nguyện viên ở phía sau sân khấu chính. Nhớ để thẻ đậu xe trên mặt đồng hồ xe nha.",
    quote: "Nhờ có bà con tình nguyện mà lễ hội mới được tổ chức mỗi năm.",
    cite: "— Ban Điều Hành lễ hội",
    h2b: "Liên lạc",
    dl: [
      ["Bàn tình nguyện viên", "volunteers@example.org"],
      ["Khẩn cấp trong ngày hội", "Gọi 911 trước, rồi báo cho trưởng nhóm."],
    ],
    h3c: "Dành cho nhân viên",
    staff: "Danh sách ca làm nằm ở <code>/admin/roster</code>. Cập nhật design system bằng lệnh:",
    updated: "Cập nhật lần cuối bởi ban vận hành lễ hội.",
  },
};

const li = (items) => items.map((i) => `<li>${i}</li>`).join("");

export const StyleManual = {
  name: "Style manual specimen",
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <article class="ls-prose">
        <h1>${t.h1}</h1>
        <p class="ls-lead">${t.lead}</p>
        <p>${t.intro}</p>

        <h2>${t.h2a}</h2>
        <p>${t.arrive}</p>
        <ul>
          ${li(t.bring)}
          <li>${t.checkin}<ul>${li(t.checkinSub)}</ul></li>
        </ul>

        <h3>${t.h3a}</h3>
        <ol>${li(t.steps)}</ol>

        <h3>${t.h3b}</h3>
        <table>
          <thead><tr>${t.th.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
          <tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>

        <h4>${t.h4}</h4>
        <p>${t.parking}</p>

        <blockquote>
          <p>${t.quote}</p>
          <footer>${t.cite}</footer>
        </blockquote>

        <hr />

        <h2>${t.h2b}</h2>
        <dl>${t.dl.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>

        <h3>${t.h3c}</h3>
        <p>${t.staff}</p>
        <pre><code>node tools/lsds.mjs sync eglny</code></pre>

        <p><small>${t.updated}</small></p>
      </article>
    `;
  },
};

const STAIR = {
  en: "Neighbors gather for Lunar New Year in Little Saigon",
  vi: "Bà con tụ hội mừng Tết Nguyên Đán ở Little Saigon",
};

const BODY = {
  en: "Body text sits at the base size with relaxed leading so long paragraphs stay comfortable to read on a phone.",
  vi: "Chữ nội dung dùng cỡ cơ bản với khoảng cách dòng thoáng để đọc đoạn dài trên điện thoại vẫn dễ chịu.",
};

export const HeadingStair = {
  name: "Heading stair",
  render: (_args, { globals }) => {
    const locale = globals.locale === "vi" ? "vi" : "en";
    const s = STAIR[locale];
    const row = (label, token, leading, el, text = s, cls = "") => {
      const tag = el === "small" ? "p" : el;
      const inner = el === "small" ? `<small>${text}</small>` : text;
      const classAttr = cls ? ` class="${cls}"` : "";
      return `
        <div style="display:grid;gap:0.35rem">
          <p class="ls-prose-caption" style="margin:0"><code>${label}</code> · <code>${token}</code> · <code>${leading}</code></p>
          <${tag}${classAttr} style="margin:0">${inner}</${tag}>
        </div>`;
    };
    return `
      <div class="ls-prose" style="--ls-prose-flow:1.75rem">
        ${row("h1", "--ls-text-3xl", "--ls-line-height-heading", "h1")}
        ${row("h2", "--ls-text-2xl", "--ls-line-height-heading", "h2")}
        ${row("h3", "--ls-text-xl", "--ls-line-height-heading", "h3")}
        ${row("h4", "--ls-text-lg", "--ls-line-height-heading", "h4")}
        ${row("p.ls-lead", "--ls-text-lg", "1.5", "p", BODY[locale], "ls-lead")}
        ${row("p", "--ls-text-base", "--ls-line-height-body", "p", BODY[locale])}
        ${row("small", "--ls-text-sm", "--ls-line-height-body", "small", BODY[locale])}
      </div>
    `;
  },
};
