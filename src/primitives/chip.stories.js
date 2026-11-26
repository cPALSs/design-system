export default {
  title: "Primitives/Status Chip",
};

const COPY = {
  en: {
    needs: "Needs you",
    staff: "Wait on Staff",
    pending: "Pending",
    done: "Done",
    optional: "Optional",
    na: "No actions",
  },
  vi: {
    needs: "Cần bạn xác nhận",
    staff: "Đang chờ Ban Tổ Chức",
    pending: "Chưa tới hạn",
    done: "Hoàn tất",
    optional: "Không bắt buộc",
    na: "Không cần thao tác",
  },
};

const MEANING = {
  en: {
    head: ["Chip", "Class", "Meaning"],
    needs: "Partner or vendor owes an action <strong>right now</strong> (choosing load-in day, uploading COI/ack)",
    staff: "Staff owes a <strong>pre-event</strong> action right now (reviewing upload, assigning booth, issuing pass)",
    pending: "Future, event-day, or milestone-gated item. Neither side is blocked today",
    done: "Completed, approved, or checked in",
    optional: "Not required to seat or clear (post-event survey, optional brand/web card)",
    na: "Informational card only (e.g. complimentary $0 fee card)",
  },
  vi: {
    head: ["Nhãn", "Class", "Ý nghĩa"],
    needs: "Đối tác hoặc chủ gian hàng cần làm <strong>ngay bây giờ</strong> (chọn ngày dọn vào, tải lên COI / xác nhận)",
    staff: "Ban Tổ Chức cần xử lý <strong>trước ngày hội</strong> (duyệt hồ sơ, xếp gian hàng, cấp thẻ)",
    pending: "Việc tương lai, việc trong ngày hội, hoặc chờ mốc thời gian. Hôm nay chưa ai bị kẹt",
    done: "Đã xong, đã duyệt, hoặc đã check-in",
    optional: "Không bắt buộc để được xếp chỗ (khảo sát sau sự kiện, logo / thông tin web)",
    na: "Thẻ chỉ để thông tin (ví dụ: phí $0 được miễn)",
  },
};

const KEYS = [
  ["needs", "needs-you"],
  ["staff", "staff"],
  ["pending", "pending"],
  ["done", "done"],
  ["optional", "optional"],
  ["na", "na"],
];

const locale = (globals) => (globals.locale === "vi" ? "vi" : "en");

export const AllStatuses = {
  render: (_args, { globals }) => {
    const t = COPY[locale(globals)];
    return `
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center">
        ${KEYS.map(([k, mod]) => `<span class="ls-chip ls-chip--${mod}">${t[k]}</span>`).join("")}
      </div>
    `;
  },
};

export const Legend = {
  render: (_args, { globals }) => {
    const l = locale(globals);
    const t = COPY[l];
    const m = MEANING[l];
    return `
      <div class="ls-prose" style="--ls-prose-measure:none">
        <table>
          <thead><tr>${m.head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
          <tbody>
            ${KEYS.map(
              ([k, mod]) => `
              <tr>
                <td style="white-space:nowrap"><span class="ls-chip ls-chip--${mod}">${t[k]}</span></td>
                <td style="white-space:nowrap"><code>.ls-chip--${mod}</code></td>
                <td>${m[k]}</td>
              </tr>`,
            ).join("")}
          </tbody>
        </table>
      </div>
    `;
  },
};

const HUB = {
  en: {
    title: "Booth & load-in",
    rows: [
      ["Choose your load-in day", "needs"],
      ["Upload certificate of insurance", "staff"],
      ["Event-day arrival & setup", "pending"],
      ["Sign vendor agreement", "done"],
      ["Post-event survey", "optional"],
    ],
    note: "The header says <strong>Needs you</strong> because at least one row does. Event-day arrival stays <strong>Pending</strong> until it happens.",
  },
  vi: {
    title: "Gian hàng & dọn vào",
    rows: [
      ["Chọn ngày dọn vào", "needs"],
      ["Tải lên giấy bảo hiểm (COI)", "staff"],
      ["Tới nơi & dựng gian hàng ngày hội", "pending"],
      ["Ký hợp đồng gian hàng", "done"],
      ["Khảo sát sau sự kiện", "optional"],
    ],
    note: "Phần đầu ghi <strong>Cần bạn xác nhận</strong> vì có ít nhất một dòng như vậy. Việc tới nơi ngày hội luôn <strong>Chưa tới hạn</strong> cho tới khi diễn ra.",
  },
};

export const InHubChecklist = {
  name: "In a hub checklist",
  render: (_args, { globals }) => {
    const l = locale(globals);
    const t = COPY[l];
    const h = HUB[l];
    const mod = Object.fromEntries(KEYS);
    return `
      <div style="max-width:30rem">
        <div class="ls-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;margin-bottom:0.75rem">
            <h3 class="ls-card-title" style="margin:0">${h.title}</h3>
            <span class="ls-chip ls-chip--needs-you">${t.needs}</span>
          </div>
          <ul style="list-style:none;margin:0;padding:0">
            ${h.rows
              .map(
                ([label, k], i) => `
              <li style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;padding:0.6rem 0;${i ? "border-top:1px solid var(--ls-border)" : ""}">
                <span>${label}</span>
                <span class="ls-chip ls-chip--${mod[k]}">${t[k]}</span>
              </li>`,
              )
              .join("")}
          </ul>
        </div>
        <p class="ls-muted" style="font-size:var(--ls-text-sm);margin:0.75rem 0 0">${h.note}</p>
      </div>
    `;
  },
};
