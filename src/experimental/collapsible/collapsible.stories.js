export default {
  title: "Experimental/Collapsible",
  tags: ["experimental"],
};

const COPY = {
  en: {
    q1: "What should I bring on load-in day?",
    a1: "Your booth kit, a printed copy of your confirmation, and anything listed on your hub.",
    q2: "Who do I contact on site?",
    a2: "Find the volunteer captain at the check-in tent near the main entrance.",
    s1: "Step 1 — Upload documents",
    b1: "Details for this step go here. The body lines up with the label, not the caret.",
    s2: "Step 2 — Confirm your arrival",
    b2: "Pick an arrival window that works for your team.",
  },
  vi: {
    q1: "Ngày dựng lều cần mang theo gì?",
    a1: "Bộ dụng cụ gian hàng, bản in xác nhận, và các món ghi trong trang của bạn.",
    q2: "Tại chỗ liên lạc với ai?",
    a2: "Tìm trưởng nhóm tình nguyện viên ở lều ghi danh gần cổng chính.",
    s1: "Bước 1 — Tải giấy tờ lên",
    b1: "Chi tiết của bước này hiển thị ở đây. Phần nội dung thẳng hàng với tiêu đề, không phải mũi tên.",
    s2: "Bước 2 — Xác nhận giờ đến",
    b2: "Chọn khung giờ đến phù hợp với nhóm của bạn.",
  },
};

const t = (globals) => COPY[globals.locale] || COPY.en;

const item = (label, body, { start = false, open = false } = {}) => `
  <details class="ls-collapsible${start ? " ls-collapsible--caret-start" : ""}"${open ? " open" : ""}>
    <summary class="ls-collapsible-summary">
      ${start ? `<span class="ls-collapsible-caret" aria-hidden="true"></span><span>${label}</span>` : `<span style="flex:1">${label}</span><span class="ls-collapsible-caret" aria-hidden="true"></span>`}
    </summary>
    <div class="ls-collapsible-body"><p style="margin:0">${body}</p></div>
  </details>
`;

export const CaretEnd = {
  name: "Caret at end",
  render: (_args, { globals }) => {
    const c = t(globals);
    return `<div style="max-width:32rem">${item(c.q1, c.a1, { open: true })}${item(c.q2, c.a2)}</div>`;
  },
};

export const CaretStart = {
  name: "Caret at start",
  render: (_args, { globals }) => {
    const c = t(globals);
    return `<div style="max-width:32rem">${item(c.s1, c.b1, { start: true, open: true })}${item(c.s2, c.b2, { start: true })}</div>`;
  },
};
