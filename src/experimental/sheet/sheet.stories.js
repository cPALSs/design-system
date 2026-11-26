export default {
  title: "Experimental/Sheet",
  tags: ["experimental"],
};

const COPY = {
  en: {
    trigger: "Open filters sheet",
    title: "Directory filters",
    viOnly: "Speaks Vietnamese",
    openNow: "Include graduated listings",
    done: "Apply filters",
  },
  vi: {
    trigger: "Mở bảng lọc danh sách",
    title: "Bộ lọc danh bạ",
    viOnly: "Có nhân viên nói tiếng Việt",
    openNow: "Hiển thị cả địa điểm đã đóng cửa",
    done: "Áp dụng bộ lọc",
  },
};

export const BottomSheetOpen = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div style="min-height:320px;position:relative">
        <button type="button" class="ls-btn ls-btn--secondary ls-btn--sm" data-ls-sheet-open="demo-sheet" aria-expanded="true">
          ${t.trigger}
        </button>
        <div class="ls-sheet-overlay" data-ls-sheet-overlay="demo-sheet"></div>
        <aside id="demo-sheet" class="ls-sheet ls-is-open" data-ls-sheet="demo-sheet" aria-hidden="false" role="dialog" aria-label="${t.title}">
          <button type="button" class="ls-sheet-handle" data-ls-sheet-close aria-label="Close">▾</button>
          <div class="ls-sheet-panel">
            <div class="ls-sheet-head">
              <h2 class="ls-sheet-title">${t.title}</h2>
              <button type="button" class="ls-btn ls-btn--clear ls-btn--sm" data-ls-sheet-close>✕</button>
            </div>
            <div class="ls-sheet-body">
              <label style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.75rem">
                <input type="checkbox" checked /> ${t.viOnly}
              </label>
              <label style="display:flex;gap:0.5rem;align-items:center;margin-bottom:1rem">
                <input type="checkbox" /> ${t.openNow}
              </label>
              <button type="button" class="ls-btn ls-btn--primary ls-btn--sm" data-ls-sheet-close>${t.done}</button>
            </div>
          </div>
        </aside>
      </div>
    `;
  },
};
