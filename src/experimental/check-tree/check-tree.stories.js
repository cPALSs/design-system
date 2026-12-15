import { initCheckTrees } from "./check-tree.js";

export default {
  title: "Experimental/Check tree",
  tags: ["experimental"],
};

const COPY = {
  en: {
    parent: "Traffic flow",
    kids: ["Emergency lanes", "Barriers", "Queues & lanes"],
    parent2: "Booth amenities",
    kids2: ["Electricity", "Water hookup", "Extra table"],
  },
  vi: {
    parent: "Lưu thông",
    kids: ["Lối khẩn cấp", "Rào chắn", "Hàng chờ & làn xe"],
    parent2: "Tiện ích gian hàng",
    kids2: ["Điện", "Nối nước", "Thêm bàn"],
  },
};

const t = (globals) => COPY[globals.locale] || COPY.en;

const tree = (parent, kids, on) => `
  <div class="ls-check-tree" data-ls-check-tree>
    <label class="ls-choice"><input type="checkbox" data-ls-check-parent><span>${parent}</span></label>
    <div class="ls-check-tree-children">
      ${kids.map((k, i) => `<label class="ls-choice"><input type="checkbox" value="${i}"${on.includes(i) ? " checked" : ""}><span>${k}</span></label>`).join("")}
    </div>
  </div>`;

const wire = (html) => {
  const el = document.createElement("div");
  el.style.maxWidth = "20rem";
  el.innerHTML = html;
  queueMicrotask(() => initCheckTrees(el));
  return el;
};

export const Partial = {
  name: "Some children on (dash)",
  render: (_args, { globals }) => { const c = t(globals); return wire(tree(c.parent, c.kids, [0, 1])); },
};

export const All = {
  name: "All children on",
  render: (_args, { globals }) => { const c = t(globals); return wire(tree(c.parent2, c.kids2, [0, 1, 2])); },
};

export const None = {
  name: "No children on",
  render: (_args, { globals }) => { const c = t(globals); return wire(tree(c.parent2, c.kids2, [])); },
};
