export default {
  title: "Page Layouts/Compositions",
};

const COPY = {
  en: {
    hubTitle: "Booth & Load-in",
    hubLead: "Confirm your arrival window and upload your COI before Friday setup.",
    needs: "Needs you",
    staff: "Wait on Staff",
    done: "Done",
    pending: "Pending",
    row1: "Load-in plans set",
    row2: "Certificate of Insurance review",
    row3: "Booth assignment",
    row4: "Day-of Fire inspection",
    cta: "Save arrival plan",
    histTitle: "Parade History (Krewe preview)",
    histLead: "Tết parades the community put on the street across Greater Sacramento.",
    y2010: "2010 — Stockton Blvd Tết Parade",
    y2010Body: "First Little Saigon corridor procession along Stockton Blvd between Florin Rd and Fruitridge Rd.",
    y2026: "2026 — Golden Harvest Parade",
    y2026Body: "Little Saigon Krewe marches as a unified cultural contingent with youth lion dancers and ao dai.",
  },
  vi: {
    hubTitle: "Gian Hàng & Giờ Dựng Lều",
    hubLead: "Vui lòng chọn khung giờ vào bãi và tải lên giấy bảo hiểm COI trước chiều thứ Sáu.",
    needs: "Cần bạn xác nhận",
    staff: "Đang chờ Ban Tổ Chức",
    done: "Hoàn tất",
    pending: "Chưa tới hạn",
    row1: "Chọn ngày dựng gian hàng",
    row2: "Duyệt giấy bảo hiểm (COI)",
    row3: "Sắp xếp số gian hàng",
    row4: "Kiểm tra an toàn phòng cháy ngày hội",
    cta: "Lưu kế hoạch dựng lều",
    histTitle: "Lịch Sử Diễu Hành (Krewe)",
    histLead: "Các cuộc diễu hành Tết cộng đồng người Việt tổ chức tại vùng Đại Sacramento.",
    y2010: "2010 — Diễu Hành Tết Đại Lộ Stockton Blvd",
    y2010Body: "Đoàn diễu hành cộng đồng đầu tiên dọc hành lang Little Saigon trên Stockton Blvd.",
    y2026: "2026 — Diễu Hành Mùa Gặt Vàng",
    y2026Body: "Little Saigon Krewe diễu hành với đội múa lân thanh thiếu niên và tà áo dài truyền thống.",
  },
};

export const SponsorHubCard = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <article class="ls-card" style="max-width:42rem">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap">
          <h2 class="ls-card-title" style="font-size:1.15rem">${t.hubTitle}</h2>
          <span class="ls-chip ls-chip--needs-you">${t.needs}</span>
        </div>
        <p class="ls-card-body">${t.hubLead}</p>
        <ul style="list-style:none;margin:0.75rem 0;padding:0;display:flex;flex-direction:column;gap:0.55rem">
          <li style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.5rem 0;border-top:1px solid var(--ls-border)">
            <span>${t.row1}</span><span class="ls-chip ls-chip--needs-you">${t.needs}</span>
          </li>
          <li style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.5rem 0;border-top:1px solid var(--ls-border)">
            <span>${t.row2}</span><span class="ls-chip ls-chip--staff">${t.staff}</span>
          </li>
          <li style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.5rem 0;border-top:1px solid var(--ls-border)">
            <span>${t.row3}</span><span class="ls-chip ls-chip--done">${t.done}</span>
          </li>
          <li style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.5rem 0;border-top:1px solid var(--ls-border)">
            <span>${t.row4}</span><span class="ls-chip ls-chip--pending">${t.pending}</span>
          </li>
        </ul>
        <div class="ls-btn-row" style="margin-top:0.5rem">
          <button type="button" class="ls-btn ls-btn--pill ls-btn--primary">${t.cta}</button>
        </div>
      </article>
    `;
  },
};

export const ParadeHistoryTimeline = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-doc-layout">
        <nav class="ls-doc-toc" data-ls-toc aria-label="On this page">
          <p class="ls-doc-toc-label">Years</p>
          <a class="ls-doc-toc-link ls-is-active" href="#hist-2026" data-toc-target="hist-2026">2026</a>
          <a class="ls-doc-toc-link" href="#hist-2010" data-toc-target="hist-2010">2010</a>
        </nav>
        <div class="ls-doc-main">
          <p class="ls-lead">${t.histLead}</p>
          <section class="ls-doc-section" id="hist-2026">
            <h2 class="ls-section-heading" id="hist-2026-h">${t.y2026}</h2>
            <p>${t.y2026Body}</p>
          </section>
          <section class="ls-doc-section" id="hist-2010">
            <h2 class="ls-section-heading" id="hist-2010-h">${t.y2010}</h2>
            <p>${t.y2010Body}</p>
          </section>
        </div>
      </div>
    `;
  },
};
