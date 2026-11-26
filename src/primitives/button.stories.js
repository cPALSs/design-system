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

export const Hierarchy = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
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
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-btn-row">
        <button type="button" class="ls-btn ls-btn--pill ls-btn--primary">${t.pillPrimary}</button>
        <button type="button" class="ls-btn ls-btn--pill ls-btn--secondary">${t.pillSecondary}</button>
        <button type="button" class="ls-btn ls-btn--pill ls-btn--sm ls-btn--tertiary">${t.pillSecondary}</button>
      </div>
    `;
  },
};
