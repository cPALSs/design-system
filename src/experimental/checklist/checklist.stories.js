export default {
  title: "Experimental/Digital Checklist",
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

const item = ({ label, chip, mod, note, body, open }) => `
        <li>
          <details class="ls-collapsible ls-collapsible--caret-start ls-checklist-item"${open ? " open" : ""}>
            <summary class="ls-collapsible-summary ls-checklist-item-row">
              <span class="ls-collapsible-caret" aria-hidden="true"></span>
              <span class="ls-checklist-item-label">${label}</span>
              <span class="ls-chip ls-chip--${mod}">${chip}</span>
              ${note ? `<span class="ls-checklist-item-note">${note}</span>` : ""}
            </summary>
            <div class="ls-collapsible-body ls-checklist-item-body"><p>${body}</p></div>
          </details>
        </li>`;

const staticItem = ({ label, chip, mod }) => `
        <li>
          <div class="ls-checklist-item">
            <div class="ls-checklist-item-row">
              <span class="ls-checklist-item-label">${label}</span>
              <span class="ls-chip ls-chip--${mod}">${chip}</span>
            </div>
          </div>
        </li>`;

const section = (c, { open, itemOpen }) => `
  <details class="ls-collapsible ls-checklist-section"${open ? " open" : ""}>
    <summary class="ls-collapsible-summary ls-checklist-head">
      <h3 class="ls-checklist-title">${c.title}</h3>
      <span class="ls-checklist-chips">
        <span class="ls-chip ls-chip--needs-you">${c.needs}</span>
        <span class="ls-collapsible-caret" aria-hidden="true"></span>
      </span>
      <span class="ls-checklist-summary">${c.summary}</span>
    </summary>
    <div class="ls-collapsible-body ls-checklist-body">
      <ul class="ls-checklist-items">
        ${item({ label: c.upload, chip: c.needs, mod: "needs-you", note: c.uploadNote, body: c.uploadBody, open: itemOpen })}
        ${item({ label: c.district, chip: c.pending, mod: "pending", note: c.districtNote, body: c.districtBody })}
        ${staticItem({ label: c.signed, chip: c.done, mod: "done" })}
      </ul>
    </div>
  </details>
`;

export const Collapsible = {
  render: (_args, { globals }) => `<div class="ls-checklist" style="max-width:36rem">${section(t(globals), { open: true, itemOpen: true })}</div>`,
};

export const Collapsed = {
  render: (_args, { globals }) => `<div class="ls-checklist" style="max-width:36rem">${section(t(globals), { open: false })}</div>`,
};

export const Static = {
  name: "Static (not collapsible)",
  render: (_args, { globals }) => {
    const c = t(globals);
    return `
      <div class="ls-checklist" style="max-width:36rem">
        <article class="ls-checklist-section">
          <div class="ls-checklist-head">
            <h3 class="ls-checklist-title">${c.title}</h3>
            <span class="ls-checklist-chips">
              <span class="ls-chip ls-chip--done">${c.done}</span>
            </span>
          </div>
          <div class="ls-checklist-body">
            <ul class="ls-checklist-items">${staticItem({ label: c.signed, chip: c.done, mod: "done" })}</ul>
          </div>
        </article>
      </div>
    `;
  },
};
