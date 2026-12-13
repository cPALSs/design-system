export default {
  title: "Experimental/Data Table",
  tags: ["experimental"],
};

const COPY = {
  en: {
    vendorsTitle: "Food vendors",
    vendorsCaption: "Food vendors, sorted by booth",
    cols: { vendor: "Vendor", booth: "Booth", balance: "Balance due", status: "Status", actions: "Actions" },
    open: "Open",
    needs: "Needs you",
    staff: "Wait on Staff",
    pending: "Pending",
    done: "Done",
    rows: [
      { name: "Sample Bánh Mì Co.", sub: "Food · cooks", booth: "B-04", balance: 125, status: "needs" },
      { name: "Example Tea House", sub: "Drinks", booth: "B-11", balance: 0, status: "done" },
      { name: "Demo Chè Stand", sub: "Desserts", booth: "A-02", balance: 250, status: "staff" },
      { name: "Placeholder Grill", sub: "Food · cooks", booth: "C-07", balance: 1050, status: "pending" },
    ],
    shiftsCaption: "Volunteer shifts (sample)",
    shiftCols: ["Shift", "Time", "Volunteers needed", "Tasks"],
    shifts: [
      ["Setup", "7:00–10:00 AM", 12, "Unload tents, lay out booth markers, set up the info table."],
      ["Gates", "10:00 AM–2:00 PM", 8, "Greet guests, hand out maps, count attendance."],
      ["Teardown", "6:00–8:00 PM", 15, "Fold tables, bag trash, walk the lawn for litter."],
    ],
    empty: "No vendors match these filters.",
    clear: "Clear filters",
    do: "Do",
    dont: "Don't",
    doNote: "Text starts at the left; money lines up on the decimal at the right; the chip column reads straight down.",
    dontNote: "Centered and mixed alignment makes every row a new scan, and amounts no longer line up by place value.",
    wideCaption: "Sponsor benefits by tier (sample)",
    wideCols: ["Benefit", "Gold", "Silver", "Bronze", "Community"],
    wide: [
      ["Logo on stage banner", "Large", "Medium", "Small", "—"],
      ["Booth at the festival", "10′ × 20′", "10′ × 10′", "10′ × 10′", "—"],
      ["Stage mention", "3×", "2×", "1×", "—"],
    ],
    scrollLabel: "Sponsor benefits table, scrolls sideways",
  },
  vi: {
    vendorsTitle: "Gian hàng thức ăn",
    vendorsCaption: "Gian hàng thức ăn, xếp theo số gian",
    cols: { vendor: "Gian hàng", booth: "Số gian", balance: "Còn nợ", status: "Trạng thái", actions: "Thao tác" },
    open: "Mở",
    needs: "Cần bạn xác nhận",
    staff: "Đang chờ Ban Tổ Chức",
    pending: "Chưa tới hạn",
    done: "Hoàn tất",
    rows: [
      { name: "Sample Bánh Mì Co.", sub: "Thức ăn · nấu tại chỗ", booth: "B-04", balance: 125, status: "needs" },
      { name: "Example Tea House", sub: "Đồ uống", booth: "B-11", balance: 0, status: "done" },
      { name: "Demo Chè Stand", sub: "Tráng miệng", booth: "A-02", balance: 250, status: "staff" },
      { name: "Placeholder Grill", sub: "Thức ăn · nấu tại chỗ", booth: "C-07", balance: 1050, status: "pending" },
    ],
    shiftsCaption: "Ca tình nguyện (mẫu)",
    shiftCols: ["Ca", "Giờ", "Số người cần", "Công việc"],
    shifts: [
      ["Dựng lều", "7:00–10:00 sáng", 12, "Dỡ lều, đặt mốc gian hàng, dựng bàn thông tin."],
      ["Cổng vào", "10:00 sáng–2:00 chiều", 8, "Chào khách, phát bản đồ, đếm số người tham dự."],
      ["Dọn dẹp", "6:00–8:00 tối", 15, "Xếp bàn, gom rác, đi một vòng nhặt rác trên bãi cỏ."],
    ],
    empty: "Không có gian hàng nào khớp với bộ lọc.",
    clear: "Xóa bộ lọc",
    do: "Nên",
    dont: "Không nên",
    doNote: "Chữ canh trái; số tiền canh phải để thẳng hàng theo hàng đơn vị; cột nhãn trạng thái đọc thẳng xuống.",
    dontNote: "Canh giữa và canh lẫn lộn khiến mỗi hàng phải dò lại từ đầu, và số tiền không còn thẳng hàng.",
    wideCaption: "Quyền lợi nhà tài trợ theo hạng (mẫu)",
    wideCols: ["Quyền lợi", "Vàng", "Bạc", "Đồng", "Cộng đồng"],
    wide: [
      ["Logo trên băng rôn sân khấu", "Lớn", "Vừa", "Nhỏ", "—"],
      ["Gian hàng tại lễ hội", "10′ × 20′", "10′ × 10′", "10′ × 10′", "—"],
      ["Giới thiệu trên sân khấu", "3 lần", "2 lần", "1 lần", "—"],
    ],
    scrollLabel: "Bảng quyền lợi nhà tài trợ, kéo ngang để xem",
  },
};

const CHIP = { needs: "needs-you", staff: "staff", pending: "pending", done: "done" };
const t = (globals) => COPY[globals.locale] || COPY.en;
const money = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

const vendorRow = (c, r) => `
  <tr>
    <td data-label="${c.cols.vendor}">${r.name}<span class="ls-table-sub">${r.sub}</span></td>
    <td data-label="${c.cols.booth}" class="ls-table-nowrap" data-sort="${r.booth}">${r.booth}</td>
    <td data-label="${c.cols.balance}" class="ls-table-num" data-sort="${r.balance}">${money(r.balance)}</td>
    <td data-label="${c.cols.status}"><span class="ls-chip ls-chip--${CHIP[r.status]}">${c[r.status]}</span></td>
    <td class="ls-table-actions"><a class="ls-btn ls-btn--pill ls-btn--sm ls-btn--secondary" href="#">${c.open}</a></td>
  </tr>`;

const vendorTable = (c, { mods = "", sort = "booth", rows = c.rows, caption = c.vendorsCaption } = {}) => {
  const th = (key, label, cls = "") =>
    `<th scope="col"${cls ? ` class="${cls}"` : ""}${key === sort ? ' aria-sort="ascending"' : ""}><button type="button" class="ls-table-sort" data-col="${key}">${label}</button></th>`;
  return `
    <table class="ls-table ${mods}">
      <caption class="ls-sr-only">${caption}</caption>
      <thead>
        <tr>
          ${th("vendor", c.cols.vendor)}
          ${th("booth", c.cols.booth)}
          ${th("balance", c.cols.balance, "ls-table-num")}
          <th scope="col">${c.cols.status}</th>
          <th scope="col" class="ls-table-actions"><span class="ls-sr-only">${c.cols.actions}</span></th>
        </tr>
      </thead>
      <tbody>${rows.map((r) => vendorRow(c, r)).join("")}</tbody>
    </table>`;
};

const sortable = (root) => {
  root.addEventListener("click", (e) => {
    const btn = e.target.closest(".ls-table-sort");
    if (!btn) return;
    const th = btn.closest("th");
    const table = th.closest("table");
    const idx = [...th.parentElement.children].indexOf(th);
    const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    table.querySelectorAll("thead th[aria-sort]").forEach((h) => h.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", dir);
    const tbody = table.tBodies[0];
    const key = (tr) => tr.children[idx].dataset.sort ?? tr.children[idx].textContent.trim();
    const rows = [...tbody.rows].sort((a, b) => {
      const x = key(a), y = key(b);
      const n = !isNaN(x) && !isNaN(y) ? x - y : x.localeCompare(y, "vi");
      return dir === "ascending" ? n : -n;
    });
    tbody.append(...rows);
  });
  return root;
};

const sortRows = (rows) => [...rows].sort((a, b) => a.booth.localeCompare(b.booth));

export const AdminList = {
  name: "Admin list (sortable)",
  render: (_args, { globals }) => {
    const c = t(globals);
    const el = document.createElement("div");
    el.innerHTML = `
      <div class="ls-card" style="max-width:48rem">
        <h3 class="ls-card-title">${c.vendorsTitle}</h3>
        <div class="ls-table-wrap">${vendorTable(c, { mods: "ls-table--hover ls-table--stack", rows: sortRows(c.rows) })}</div>
      </div>`;
    return sortable(el);
  },
};

export const ReferenceGrid = {
  name: "Reference grid",
  render: (_args, { globals }) => {
    const c = t(globals);
    const [shift, time, need, tasks] = c.shiftCols;
    return `
      <div class="ls-table-wrap" style="max-width:48rem">
        <table class="ls-table ls-table--grid">
          <caption>${c.shiftsCaption}</caption>
          <thead><tr><th scope="col">${shift}</th><th scope="col">${time}</th><th scope="col" class="ls-table-num">${need}</th><th scope="col">${tasks}</th></tr></thead>
          <tbody>${c.shifts.map(([s, tm, n, tk]) => `<tr><th scope="row">${s}</th><td class="ls-table-nowrap">${tm}</td><td class="ls-table-num">${n}</td><td>${tk}</td></tr>`).join("")}</tbody>
        </table>
      </div>`;
  },
};

export const Framed = {
  name: "Framed (documents)",
  render: (_args, { globals }) => {
    const c = t(globals);
    const [shift, time, need, tasks] = c.shiftCols;
    return `
      <div class="ls-table-wrap" style="max-width:48rem">
        <table class="ls-table ls-table--framed">
          <thead><tr><th scope="col">${shift}</th><th scope="col">${time}</th><th scope="col" class="ls-table-num">${need}</th><th scope="col">${tasks}</th></tr></thead>
          <tbody>${c.shifts.map(([s, tm, n, tk]) => `<tr><th scope="row">${s}</th><td class="ls-table-nowrap">${tm}</td><td class="ls-table-num">${n}</td><td>${tk}</td></tr>`).join("")}</tbody>
        </table>
      </div>`;
  },
};

export const Alignment = {
  name: "Do / Don't: alignment",
  render: (_args, { globals }) => {
    const c = t(globals);
    const rows = sortRows(c.rows).slice(0, 3);
    const good = `
      <table class="ls-table">
        <thead><tr><th scope="col">${c.cols.vendor}</th><th scope="col" class="ls-table-num">${c.cols.balance}</th><th scope="col">${c.cols.status}</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td>${r.name}</td><td class="ls-table-num">${money(r.balance)}</td><td><span class="ls-chip ls-chip--${CHIP[r.status]}">${c[r.status]}</span></td></tr>`).join("")}</tbody>
      </table>`;
    const bad = `
      <table class="ls-table">
        <thead><tr><th scope="col" style="text-align:center">${c.cols.vendor}</th><th scope="col" style="text-align:center">${c.cols.balance}</th><th scope="col" style="text-align:end">${c.cols.status}</th></tr></thead>
        <tbody>${rows.map((r) => `<tr><td style="text-align:center">${r.name}</td><td style="text-align:center">$${r.balance}</td><td style="text-align:end"><span class="ls-chip ls-chip--${CHIP[r.status]}">${c[r.status]}</span></td></tr>`).join("")}</tbody>
      </table>`;
    const panel = (tone, label, table, note) => `
      <div style="flex:1 1 20rem;min-width:0">
        <p style="margin:0 0 0.5rem;font-weight:700;color:var(--ls-${tone})">${label}</p>
        <div class="ls-card" style="border-top:3px solid var(--ls-${tone})">${table}</div>
        <p class="ls-muted" style="font-size:var(--ls-text-sm);margin:0.6rem 0 0">${note}</p>
      </div>`;
    return `<div style="display:flex;flex-wrap:wrap;gap:1.5rem">${panel("success", c.do, good, c.doNote)}${panel("destructive", c.dont, bad, c.dontNote)}</div>`;
  },
};

export const EmptyState = {
  name: "Empty state",
  render: (_args, { globals }) => {
    const c = t(globals);
    return `
      <div class="ls-card" style="max-width:48rem">
        <h3 class="ls-card-title">${c.vendorsTitle}</h3>
        <div class="ls-table-wrap">
          <table class="ls-table">
            <thead><tr><th scope="col">${c.cols.vendor}</th><th scope="col">${c.cols.booth}</th><th scope="col" class="ls-table-num">${c.cols.balance}</th><th scope="col">${c.cols.status}</th></tr></thead>
            <tbody><tr><td colspan="4" class="ls-table-empty">${c.empty}<br><button type="button" class="ls-btn ls-btn--pill ls-btn--sm ls-btn--tertiary" style="margin-top:0.75rem">${c.clear}</button></td></tr></tbody>
          </table>
        </div>
      </div>`;
  },
};

export const MobileStacked = {
  name: "Mobile: stacked rows",
  render: (_args, ctx) => AdminList.render(_args, ctx),
  globals: { viewport: { value: "mobile375", isRotated: false } },
};

export const MobileScroll = {
  name: "Mobile: sideways scroll",
  render: (_args, { globals }) => {
    const c = t(globals);
    const [first, ...tiers] = c.wideCols;
    return `
      <div class="ls-table-wrap" tabindex="0" role="region" aria-label="${c.scrollLabel}">
        <table class="ls-table ls-table--grid" style="min-width:34rem">
          <caption>${c.wideCaption}</caption>
          <thead><tr><th scope="col">${first}</th>${tiers.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead>
          <tbody>${c.wide.map(([b, ...v]) => `<tr><th scope="row">${b}</th>${v.map((x) => `<td class="ls-table-nowrap">${x}</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
      </div>`;
  },
  globals: { viewport: { value: "mobile375", isRotated: false } },
};
