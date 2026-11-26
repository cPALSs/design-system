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

export const AllStatuses = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center">
        <span class="ls-chip ls-chip--needs-you">${t.needs}</span>
        <span class="ls-chip ls-chip--staff">${t.staff}</span>
        <span class="ls-chip ls-chip--pending">${t.pending}</span>
        <span class="ls-chip ls-chip--done">${t.done}</span>
        <span class="ls-chip ls-chip--optional">${t.optional}</span>
        <span class="ls-chip ls-chip--na">${t.na}</span>
      </div>
    `;
  },
};
