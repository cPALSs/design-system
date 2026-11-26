export default {
  title: "Experimental/Tabs",
};

const COPY = {
  en: {
    aria: "Booth details",
    t1: "Overview",
    t2: "Checklist",
    t3: "Payments",
    t4: "Archive",
    p1: "Space 10×10 canopy, one 6-foot table, and two chairs. Load-in begins at 7:00 AM.",
    p2: "Certificate of insurance, onsite contact, and booth logo are tracked here.",
    p3: "Seat-lock received ($375). Remaining balance due January 29.",
    segAria: "Roster filter",
    s1: "Active",
    s2: "Pending",
    s3: "Archived",
    sp1: "14 active club members with signed waivers.",
    sp2: "3 members waiting on parent consent.",
    sp3: "2 alumni from the 2026 season.",
  },
  vi: {
    aria: "Chi tiết gian hàng",
    t1: "Tổng quan",
    t2: "Danh sách",
    t3: "Thanh toán",
    t4: "Lưu trữ",
    p1: "Gian hàng 10×10, một bàn 6 foot và hai ghế. Dựng gian hàng từ 7:00 sáng.",
    p2: "Giấy bảo hiểm (COI), người liên hệ tại chỗ và logo gian hàng được theo dõi tại đây.",
    p3: "Đã nhận tiền giữ chỗ ($375). Phần còn lại hạn chót 29 tháng 1.",
    segAria: "Lọc danh sách",
    s1: "Đang hoạt động",
    s2: "Chờ duyệt",
    s3: "Đã lưu trữ",
    sp1: "14 thành viên đã ký giấy miễn trừ.",
    sp2: "3 thành viên đang chờ phụ huynh xác nhận.",
    sp3: "2 cựu thành viên mùa lễ hội 2026.",
  },
};

export const Underline = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-tabs" data-ls-tabs style="max-width:38rem">
        <div class="ls-tablist" role="tablist" aria-label="${t.aria}">
          <button type="button" class="ls-tab" role="tab" id="tab-overview" aria-selected="true" aria-controls="panel-overview">${t.t1}</button>
          <button type="button" class="ls-tab" role="tab" id="tab-checklist" aria-selected="false" aria-controls="panel-checklist">${t.t2} <span class="ls-tab-count">3</span></button>
          <button type="button" class="ls-tab" role="tab" id="tab-payments" aria-selected="false" aria-controls="panel-payments">${t.t3}</button>
          <button type="button" class="ls-tab" role="tab" id="tab-archive" aria-selected="false" disabled>${t.t4}</button>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="panel-overview" aria-labelledby="tab-overview">
          <p style="margin:0">${t.p1}</p>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="panel-checklist" aria-labelledby="tab-checklist" hidden>
          <p style="margin:0">${t.p2}</p>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="panel-payments" aria-labelledby="tab-payments" hidden>
          <p style="margin:0">${t.p3}</p>
        </div>
      </div>
    `;
  },
};

export const Segmented = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-tabs ls-tabs--segmented" data-ls-tabs style="max-width:38rem">
        <div class="ls-tablist" role="tablist" aria-label="${t.segAria}">
          <button type="button" class="ls-tab" role="tab" id="seg-active" aria-selected="true" aria-controls="seg-panel-active">${t.s1} <span class="ls-tab-count">14</span></button>
          <button type="button" class="ls-tab" role="tab" id="seg-pending" aria-selected="false" aria-controls="seg-panel-pending">${t.s2} <span class="ls-tab-count">3</span></button>
          <button type="button" class="ls-tab" role="tab" id="seg-archived" aria-selected="false" aria-controls="seg-panel-archived">${t.s3}</button>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="seg-panel-active" aria-labelledby="seg-active">
          <p style="margin:0">${t.sp1}</p>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="seg-panel-pending" aria-labelledby="seg-pending" hidden>
          <p style="margin:0">${t.sp2}</p>
        </div>
        <div class="ls-tabpanel" role="tabpanel" id="seg-panel-archived" aria-labelledby="seg-archived" hidden>
          <p style="margin:0">${t.sp3}</p>
        </div>
      </div>
    `;
  },
};
