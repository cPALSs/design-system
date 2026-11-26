export default {
  title: "Primitives/Button",
};

const COPY = {
  en: {
    primary: "Join the waitlist",
    secondary: "Fund The Festival",
    tertiary: "Sponsorship packet PDF",
    clear: "Dismiss",
    pillPrimary: "Join team",
    pillSecondary: "Export CSV",
  },
  vi: {
    primary: "Ghi danh danh sách chờ",
    secondary: "Đóng góp cho Lễ Hội",
    tertiary: "Tài liệu tài trợ (PDF)",
    clear: "Đóng lại",
    pillPrimary: "Tham gia nhóm",
    pillSecondary: "Xuất danh sách",
  },
};

const locale = (globals) => (globals.locale === "vi" ? "vi" : "en");

export const Hierarchy = {
  render: (_args, { globals }) => {
    const t = COPY[locale(globals)];
    return `
      <div class="ls-btn-row">
        <button type="button" class="ls-btn ls-btn--primary">${t.primary}</button>
        <button type="button" class="ls-btn ls-btn--secondary">${t.secondary}</button>
        <button type="button" class="ls-btn ls-btn--tertiary">${t.tertiary}</button>
        <button type="button" class="ls-btn ls-btn--clear">${t.clear}</button>
      </div>
    `;
  },
};

export const Pills = {
  render: (_args, { globals }) => {
    const t = COPY[locale(globals)];
    return `
      <div class="ls-btn-row">
        <button type="button" class="ls-btn ls-btn--pill ls-btn--primary">${t.pillPrimary}</button>
        <button type="button" class="ls-btn ls-btn--pill ls-btn--secondary">${t.pillSecondary}</button>
        <button type="button" class="ls-btn ls-btn--pill ls-btn--sm ls-btn--tertiary">${t.pillSecondary}</button>
      </div>
    `;
  },
};

const REF = {
  en: {
    head: ["Button", "Class", "Role", "Examples"],
    rows: [
      ["ls-btn--primary", "Join the waitlist", "<strong>One</strong> main conversion per page", "Apply on Idealist, Join the waitlist, Email inquiry"],
      ["ls-btn--secondary", "Fund The Festival", "Other important paths", "Fund The Festival, path choosers, Register as vendor"],
      ["ls-btn--tertiary", "Sponsorship packet", "Optional / supporting", "Sponsorship packet PDF, Discord, Close, See the registry"],
      ["ls-btn--clear", "Clear filters", "Subtle / inline cancel", "Clear filters, Dismiss"],
      ["ls-btn--pill ls-btn--primary", "Join", "Compact app action (Portal)", "Join, Export, Share link"],
    ],
  },
  vi: {
    head: ["Nút", "Class", "Vai trò", "Ví dụ"],
    rows: [
      ["ls-btn--primary", "Ghi danh danh sách chờ", "<strong>Một</strong> hành động chính duy nhất mỗi trang", "Ứng tuyển trên Idealist, Ghi danh danh sách chờ, Gửi email hỏi thông tin"],
      ["ls-btn--secondary", "Đóng góp cho Lễ Hội", "Các lựa chọn quan trọng khác", "Đóng góp cho Lễ Hội, nút chọn hướng đi, Đăng ký gian hàng"],
      ["ls-btn--tertiary", "Tài liệu tài trợ", "Phụ, không bắt buộc", "Tài liệu tài trợ (PDF), Discord, Đóng, Xem danh sách quà"],
      ["ls-btn--clear", "Xóa bộ lọc", "Hủy nhẹ, nằm trong dòng", "Xóa bộ lọc, Đóng lại"],
      ["ls-btn--pill ls-btn--primary", "Tham gia", "Nút gọn trong ứng dụng (Portal)", "Tham gia, Xuất file, Chia sẻ link"],
    ],
  },
};

export const Reference = {
  render: (_args, { globals }) => {
    const r = REF[locale(globals)];
    return `
      <div class="ls-prose" style="--ls-prose-measure:none">
        <table>
          <thead><tr>${r.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
          <tbody>
            ${r.rows
              .map(
                ([cls, label, role, examples]) => `
              <tr>
                <td style="white-space:nowrap;vertical-align:middle"><button type="button" class="ls-btn ${cls}">${label}</button></td>
                <td style="white-space:nowrap;vertical-align:middle"><code>.${cls.split(" ").join(" .")}</code></td>
                <td style="vertical-align:middle">${role}</td>
                <td style="vertical-align:middle">${examples}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  },
};

const DODONT = {
  en: {
    do: "Do",
    dont: "Don't",
    title: "Volunteer with the festival",
    body: "Shifts run two hours. Pick the one that fits your weekend.",
    primary: "Sign up to volunteer",
    secondary: "See shift times",
    tertiary: "Volunteer handbook PDF",
    doNote: "One primary. Supporting paths step down to secondary and tertiary.",
    dontNote: "Two primaries compete, and the CTA hides in a bare arrow link.",
    arrow: "Sign up here →",
  },
  vi: {
    do: "Nên",
    dont: "Không nên",
    title: "Làm tình nguyện viên cho lễ hội",
    body: "Mỗi ca hai tiếng. Chọn ca hợp với cuối tuần của anh chị.",
    primary: "Đăng ký tình nguyện",
    secondary: "Xem giờ các ca",
    tertiary: "Cẩm nang tình nguyện (PDF)",
    doNote: "Chỉ một nút chính. Các lựa chọn phụ dùng nút cấp hai và cấp ba.",
    dontNote: "Hai nút chính tranh nhau, và hành động chính bị giấu trong một link mũi tên.",
    arrow: "Đăng ký ở đây →",
  },
};

export const OnePrimaryPerPage = {
  name: "Do / Don't: one primary per page",
  render: (_args, { globals }) => {
    const t = DODONT[locale(globals)];
    const card = (tone, label, buttons, note) => `
      <div style="flex:1 1 18rem;min-width:0">
        <p style="margin:0 0 0.5rem;font-weight:700;color:var(--ls-${tone})">${label}</p>
        <div class="ls-card" style="border-top:3px solid var(--ls-${tone})">
          <h3 class="ls-card-title">${t.title}</h3>
          <p class="ls-card-body" style="margin-bottom:1rem">${t.body}</p>
          <div class="ls-btn-row">${buttons}</div>
        </div>
        <p class="ls-muted" style="font-size:var(--ls-text-sm);margin:0.6rem 0 0">${note}</p>
      </div>`;
    return `
      <div style="display:flex;flex-wrap:wrap;gap:1.5rem">
        ${card(
          "success",
          t.do,
          `<button type="button" class="ls-btn ls-btn--primary">${t.primary}</button>
           <button type="button" class="ls-btn ls-btn--secondary">${t.secondary}</button>
           <button type="button" class="ls-btn ls-btn--tertiary">${t.tertiary}</button>`,
          t.doNote,
        )}
        ${card(
          "destructive",
          t.dont,
          `<button type="button" class="ls-btn ls-btn--primary">${t.secondary}</button>
           <button type="button" class="ls-btn ls-btn--primary">${t.tertiary}</button>
           <a class="ls-link" href="#" style="align-self:center">${t.arrow}</a>`,
          t.dontNote,
        )}
      </div>
    `;
  },
};

export const MobileFullWidthRow = {
  name: "Mobile: full-width row",
  render: (_args, { globals }) => {
    const t = COPY[locale(globals)];
    return `
      <div class="ls-btn-row">
        <button type="button" class="ls-btn ls-btn--primary">${t.primary}</button>
        <button type="button" class="ls-btn ls-btn--secondary">${t.secondary}</button>
        <button type="button" class="ls-btn ls-btn--pill ls-btn--sm ls-btn--tertiary">${t.pillSecondary}</button>
      </div>
    `;
  },
  globals: { viewport: { value: "mobile375", isRotated: false } },
};
