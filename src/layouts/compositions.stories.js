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
    row1Note: "Choose your load-in day.",
    row1Body: "Pick Friday afternoon or Saturday early morning on the Configuration tab. Vehicles must leave the lawn before gates open.",
    row2: "Certificate of Insurance review",
    row2Note: "Uploaded. Staff is reviewing.",
    row2Body: "Coverage we check for:",
    row2List: ["$1,000,000 each occurrence", "$2,000,000 general aggregate", "Covers both festival days"],
    row3: "Booth assignment",
    row3Note: "Booth B-12 · north lawn",
    row4: "Day-of Fire inspection",
    row4Body: "The fire marshal walks every booth before gates open. Keep 10′ clear behind your booth and tape down cords.",
    cta: "Save arrival plan",
    brandTitle: "Brand & recognition",
    brandSummary: "Logo approved · name on the stage banner and website",
    brandLogo: "Logo files",
    brandStage: "Stage mention",
    payTitle: "Payment",
    paySummary: "Invoice sent · staff confirming receipt",
    payInvoice: "Invoice received",
    paySent: "Payment sent",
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
    row1Note: "Vui lòng chọn ngày vào bãi.",
    row1Body: "Chọn chiều thứ Sáu hoặc sáng sớm thứ Bảy trong mục Cấu hình. Xe phải rời bãi cỏ trước giờ mở cổng.",
    row2: "Duyệt giấy bảo hiểm (COI)",
    row2Note: "Đã tải lên. Ban Tổ Chức đang duyệt.",
    row2Body: "Mức bảo hiểm cần có:",
    row2List: ["$1,000,000 cho mỗi sự cố", "$2,000,000 tổng hạn mức", "Áp dụng cho cả hai ngày hội"],
    row3: "Sắp xếp số gian hàng",
    row3Note: "Gian hàng B-12 · bãi cỏ phía bắc",
    row4: "Kiểm tra an toàn phòng cháy ngày hội",
    row4Body: "Nhân viên cứu hỏa kiểm tra từng gian hàng trước giờ mở cổng. Chừa trống 10 feet phía sau gian hàng và dán gọn dây điện.",
    cta: "Lưu kế hoạch dựng lều",
    brandTitle: "Thương Hiệu & Ghi Nhận",
    brandSummary: "Logo đã duyệt · tên trên băng rôn sân khấu và trang web",
    brandLogo: "Tệp logo",
    brandStage: "Giới thiệu trên sân khấu",
    payTitle: "Thanh Toán",
    paySummary: "Đã gửi hóa đơn · Ban Tổ Chức đang xác nhận",
    payInvoice: "Đã nhận hóa đơn",
    paySent: "Đã gửi thanh toán",
    histTitle: "Lịch Sử Diễu Hành (Krewe)",
    histLead: "Các cuộc diễu hành Tết cộng đồng người Việt tổ chức tại vùng Đại Sacramento.",
    y2010: "2010 — Diễu Hành Tết Đại Lộ Stockton Blvd",
    y2010Body: "Đoàn diễu hành cộng đồng đầu tiên dọc hành lang Little Saigon trên Stockton Blvd.",
    y2026: "2026 — Diễu Hành Mùa Gặt Vàng",
    y2026Body: "Little Saigon Krewe diễu hành với đội múa lân thanh thiếu niên và tà áo dài truyền thống.",
  },
};

const staticRow = (label, mod, chip, note) => `
              <li>
                <div class="ls-checklist-item">
                  <div class="ls-checklist-item-row">
                    <span class="ls-checklist-item-label">${label}</span>
                    <span class="ls-chip ls-chip--${mod}">${chip}</span>
                    ${note ? `<span class="ls-checklist-item-note">${note}</span>` : ""}
                  </div>
                </div>
              </li>`;

export const SponsorHubCard = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-checklist" style="max-width:42rem">
        <details class="ls-collapsible ls-checklist-section" open>
          <summary class="ls-collapsible-summary ls-checklist-head">
            <h2 class="ls-checklist-title">${t.hubTitle}</h2>
            <span class="ls-checklist-chips">
              <span class="ls-chip ls-chip--needs-you">${t.needs}</span>
              <span class="ls-collapsible-caret" aria-hidden="true"></span>
            </span>
            <span class="ls-checklist-summary">${t.hubLead}</span>
          </summary>
          <div class="ls-collapsible-body ls-checklist-body">
            <ul class="ls-checklist-items">
              <li>
                <details class="ls-collapsible ls-collapsible--caret-start ls-checklist-item" open>
                  <summary class="ls-collapsible-summary ls-checklist-item-row">
                    <span class="ls-collapsible-caret" aria-hidden="true"></span>
                    <span class="ls-checklist-item-label">${t.row1}</span>
                    <span class="ls-chip ls-chip--needs-you">${t.needs}</span>
                    <span class="ls-checklist-item-note">${t.row1Note}</span>
                  </summary>
                  <div class="ls-collapsible-body ls-checklist-item-body"><p>${t.row1Body}</p></div>
                </details>
              </li>
              <li>
                <details class="ls-collapsible ls-collapsible--caret-start ls-checklist-item">
                  <summary class="ls-collapsible-summary ls-checklist-item-row">
                    <span class="ls-collapsible-caret" aria-hidden="true"></span>
                    <span class="ls-checklist-item-label">${t.row2}</span>
                    <span class="ls-chip ls-chip--staff">${t.staff}</span>
                    <span class="ls-checklist-item-note">${t.row2Note}</span>
                  </summary>
                  <div class="ls-collapsible-body ls-checklist-item-body">
                    <p>${t.row2Body}</p>
                    <ul>${t.row2List.map((x) => `<li>${x}</li>`).join("")}</ul>
                  </div>
                </details>
              </li>
              ${staticRow(t.row3, "done", t.done, t.row3Note)}
              <li>
                <details class="ls-collapsible ls-collapsible--caret-start ls-checklist-item">
                  <summary class="ls-collapsible-summary ls-checklist-item-row">
                    <span class="ls-collapsible-caret" aria-hidden="true"></span>
                    <span class="ls-checklist-item-label">${t.row4}</span>
                    <span class="ls-chip ls-chip--pending">${t.pending}</span>
                  </summary>
                  <div class="ls-collapsible-body ls-checklist-item-body"><p>${t.row4Body}</p></div>
                </details>
              </li>
            </ul>
            <div class="ls-btn-row">
              <button type="button" class="ls-btn ls-btn--pill ls-btn--primary">${t.cta}</button>
            </div>
          </div>
        </details>
        <details class="ls-collapsible ls-checklist-section">
          <summary class="ls-collapsible-summary ls-checklist-head">
            <h2 class="ls-checklist-title">${t.brandTitle}</h2>
            <span class="ls-checklist-chips">
              <span class="ls-chip ls-chip--done">${t.done}</span>
              <span class="ls-collapsible-caret" aria-hidden="true"></span>
            </span>
            <span class="ls-checklist-summary">${t.brandSummary}</span>
          </summary>
          <div class="ls-collapsible-body ls-checklist-body">
            <ul class="ls-checklist-items">${staticRow(t.brandLogo, "done", t.done)}${staticRow(t.brandStage, "pending", t.pending)}</ul>
          </div>
        </details>
        <details class="ls-collapsible ls-checklist-section">
          <summary class="ls-collapsible-summary ls-checklist-head">
            <h2 class="ls-checklist-title">${t.payTitle}</h2>
            <span class="ls-checklist-chips">
              <span class="ls-chip ls-chip--staff">${t.staff}</span>
              <span class="ls-collapsible-caret" aria-hidden="true"></span>
            </span>
            <span class="ls-checklist-summary">${t.paySummary}</span>
          </summary>
          <div class="ls-collapsible-body ls-checklist-body">
            <ul class="ls-checklist-items">${staticRow(t.payInvoice, "done", t.done)}${staticRow(t.paySent, "staff", t.staff)}</ul>
          </div>
        </details>
      </div>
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
