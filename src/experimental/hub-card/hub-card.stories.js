export default {
  title: "Experimental/Hub Card",
  tags: ["experimental"],
};

const COPY = {
  en: {
    title: "Insurance",
    summary: "Upload your certificate before Friday setup.",
    needs: "Needs you",
    staff: "Wait on Staff",
    done: "Done",
    pending: "Pending",
    upload: "Certificate uploaded",
    uploadNote: "PDF, one file per policy.",
    uploadBody: "Name all three additional insureds and cover both festival days.",
    district: "Festival COI sent to District",
    districtNote: "Staff sends this after your upload is approved.",
    districtBody: "No action from you. We'll mark this done once the District confirms receipt.",
    signed: "Coverage confirmed",
  },
  vi: {
    title: "Bảo Hiểm",
    summary: "Vui lòng tải lên giấy bảo hiểm trước chiều thứ Sáu.",
    needs: "Cần bạn xác nhận",
    staff: "Đang chờ Ban Tổ Chức",
    done: "Hoàn tất",
    pending: "Chưa tới hạn",
    upload: "Tải lên giấy bảo hiểm",
    uploadNote: "Tệp PDF, mỗi hợp đồng một tệp.",
    uploadBody: "Ghi đủ ba đơn vị được bảo hiểm bổ sung và áp dụng cho cả hai ngày hội.",
    district: "Gửi COI lễ hội cho District",
    districtNote: "Ban Tổ Chức gửi sau khi duyệt giấy của bạn.",
    districtBody: "Bạn không cần làm gì. Chúng tôi sẽ đánh dấu hoàn tất khi District xác nhận đã nhận.",
    signed: "Đã xác nhận mức bảo hiểm",
  },
};

const t = (globals) => COPY[globals.locale] || COPY.en;

const card = (c, { open, itemOpen }) => `
  <details class="ls-hub-card"${open ? " open" : ""}>
    <summary class="ls-hub-card-head">
      <h3 class="ls-hub-card-title">${c.title}</h3>
      <span class="ls-hub-card-chips">
        <span class="ls-chip ls-chip--needs-you">${c.needs}</span>
        <span class="ls-hub-card-caret" aria-hidden="true"></span>
      </span>
      <span class="ls-hub-card-summary">${c.summary}</span>
    </summary>
    <div class="ls-hub-card-body">
      <ul class="ls-hub-list">
        <li>
          <details class="ls-hub-item"${itemOpen ? " open" : ""}>
            <summary class="ls-hub-item-row">
              <span class="ls-hub-item-caret" aria-hidden="true"></span>
              <span class="ls-hub-item-label">${c.upload}</span>
              <span class="ls-chip ls-chip--needs-you">${c.needs}</span>
              <span class="ls-hub-item-note">${c.uploadNote}</span>
            </summary>
            <div class="ls-hub-item-body"><p>${c.uploadBody}</p></div>
          </details>
        </li>
        <li>
          <details class="ls-hub-item">
            <summary class="ls-hub-item-row">
              <span class="ls-hub-item-caret" aria-hidden="true"></span>
              <span class="ls-hub-item-label">${c.district}</span>
              <span class="ls-chip ls-chip--pending">${c.pending}</span>
              <span class="ls-hub-item-note">${c.districtNote}</span>
            </summary>
            <div class="ls-hub-item-body"><p>${c.districtBody}</p></div>
          </details>
        </li>
      </ul>
    </div>
  </details>
`;

export const Collapsible = {
  render: (_args, { globals }) => `<div style="max-width:36rem">${card(t(globals), { open: true, itemOpen: true })}</div>`,
};

export const Collapsed = {
  render: (_args, { globals }) => `<div style="max-width:36rem">${card(t(globals), { open: false })}</div>`,
};

export const Static = {
  name: "Static (not collapsible)",
  render: (_args, { globals }) => {
    const c = t(globals);
    return `
      <div style="max-width:36rem">
        <article class="ls-hub-card">
          <div class="ls-hub-card-head">
            <h3 class="ls-hub-card-title">${c.title}</h3>
            <span class="ls-hub-card-chips">
              <span class="ls-chip ls-chip--done">${c.done}</span>
            </span>
          </div>
          <div class="ls-hub-card-body">
            <ul class="ls-hub-list">
              <li>
                <div class="ls-hub-item">
                  <div class="ls-hub-item-row">
                    <span class="ls-hub-item-label">${c.signed}</span>
                    <span class="ls-chip ls-chip--done">${c.done}</span>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </article>
      </div>
    `;
  },
};
