export default {
  title: "Experimental/Infobox",
};

const COPY = {
  en: {
    neutralTitle: "Parking & shuttles",
    neutralBody: "Free parking is available in the District 56 lot. Overflow shuttles run every 15 minutes.",
    infoTitle: "Applications open",
    infoBody: "Food and artisan vendor applications close December 15. Reviewed in order received.",
    successTitle: "Waiver signed",
    successBody: "Your volunteer waiver is on file for the 2027 season. No further action needed.",
    warningTitle: "Certificate of insurance due soon",
    warningBody: "Upload your COI naming cPALSs and CCSD at least 14 days before load-in.",
    destructiveTitle: "Missing primary onsite contact",
    destructiveBody: "Add a day-of cell number before we can assign your booth location.",
    compactBody: "Hours and stage schedules are subject to change for weather.",
  },
  vi: {
    neutralTitle: "Bãi đậu xe & xe đưa đón",
    neutralBody: "Đậu xe miễn phí tại bãi District 56. Xe đưa đón chạy mỗi 15 phút.",
    infoTitle: "Đang mở đơn đăng ký",
    infoBody: "Đơn gian hàng ẩm thực và thủ công đóng vào ngày 15 tháng 12.",
    successTitle: "Đã ký giấy miễn trừ",
    successBody: "Giấy miễn trừ tình nguyện viên của bạn đã lưu cho mùa lễ hội 2027.",
    warningTitle: "Sắp đến hạn nộp bảo hiểm (COI)",
    warningBody: "Vui lòng nộp giấy chứng nhận bảo hiểm ghi tên cPALSs và CCSD trước ngày dựng gian hàng 14 ngày.",
    destructiveTitle: "Thiếu người liên hệ tại chỗ",
    destructiveBody: "Cần bổ sung số điện thoại liên hệ trong ngày trước khi xếp vị trí gian hàng.",
    compactBody: "Giờ hoạt động và lịch sân khấu có thể thay đổi tùy thời tiết.",
  },
};

export const Tones = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div style="display:grid;gap:0.85rem;max-width:42rem">
        <aside class="ls-infobox">
          <span class="ls-infobox-icon ls-icon ls-icon--info" aria-hidden="true"></span>
          <div class="ls-infobox-body">
            <p class="ls-infobox-title">${t.neutralTitle}</p>
            <p>${t.neutralBody}</p>
          </div>
        </aside>

        <aside class="ls-infobox ls-infobox--info">
          <span class="ls-infobox-icon ls-icon ls-icon--info" aria-hidden="true"></span>
          <div class="ls-infobox-body">
            <p class="ls-infobox-title">${t.infoTitle}</p>
            <p>${t.infoBody}</p>
          </div>
        </aside>

        <aside class="ls-infobox ls-infobox--success" role="status">
          <span class="ls-infobox-icon ls-icon ls-icon--check-circle" aria-hidden="true"></span>
          <div class="ls-infobox-body">
            <p class="ls-infobox-title">${t.successTitle}</p>
            <p>${t.successBody}</p>
          </div>
        </aside>

        <aside class="ls-infobox ls-infobox--warning" role="status">
          <span class="ls-infobox-icon ls-icon ls-icon--alert-triangle" aria-hidden="true"></span>
          <div class="ls-infobox-body">
            <p class="ls-infobox-title">${t.warningTitle}</p>
            <p>${t.warningBody}</p>
          </div>
        </aside>

        <aside class="ls-infobox ls-infobox--destructive" role="alert">
          <span class="ls-infobox-icon ls-icon ls-icon--alert-circle" aria-hidden="true"></span>
          <div class="ls-infobox-body">
            <p class="ls-infobox-title">${t.destructiveTitle}</p>
            <p>${t.destructiveBody}</p>
          </div>
        </aside>
      </div>
    `;
  },
};

export const Compact = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <aside class="ls-infobox" style="max-width:42rem">
        <div class="ls-infobox-body">
          <p>${t.compactBody}</p>
        </div>
      </aside>
    `;
  },
};
