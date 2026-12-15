/**
 * EXPERIMENTAL: check-tree — tri-state parent checkbox.
 * Wires `[data-ls-check-tree]`: the `[data-ls-check-parent]` checkbox shows
 * checked (all children on), indeterminate (some) or unchecked (none).
 * Clicking the parent turns every child on (from empty or dash) or off (from checked).
 * Children that change fire a bubbling `change`, and the container fires
 * `ls:check-tree-change` with `{ checked: [...values], parent }`.
 */

export function syncCheckTree(container) {
  const parent = container.querySelector("[data-ls-check-parent]");
  const kids = childBoxes(container);
  if (!parent || !kids.length) return;
  const on = kids.filter((k) => k.checked).length;
  parent.checked = on === kids.length;
  parent.indeterminate = on > 0 && on < kids.length;
  parent.setAttribute("aria-checked", parent.indeterminate ? "mixed" : String(parent.checked));
}

function childBoxes(container) {
  return [...container.querySelectorAll('.ls-check-tree-children input[type="checkbox"]')];
}

function emit(container) {
  const parent = container.querySelector("[data-ls-check-parent]");
  container.dispatchEvent(
    new CustomEvent("ls:check-tree-change", {
      bubbles: true,
      detail: { parent, checked: childBoxes(container).filter((k) => k.checked).map((k) => k.value) },
    }),
  );
}

export function initCheckTrees(root = document) {
  if (!root?.querySelectorAll) return;
  for (const container of root.querySelectorAll("[data-ls-check-tree]")) {
    if (container.dataset.lsCheckTreeReady === "1") continue;
    const parent = container.querySelector("[data-ls-check-parent]");
    if (!parent) continue;
    container.dataset.lsCheckTreeReady = "1";

    parent.addEventListener("change", () => {
      // The browser clears indeterminate on click and flips `checked`; a dash had checked=false, so it becomes all-on.
      const target = parent.checked;
      for (const k of childBoxes(container)) {
        if (k.checked === target || k.disabled) continue;
        k.checked = target;
        k.dispatchEvent(new Event("change", { bubbles: true }));
      }
      syncCheckTree(container);
      emit(container);
    });

    container.addEventListener("change", (e) => {
      if (e.target === parent || !childBoxes(container).includes(e.target)) return;
      syncCheckTree(container);
      if (e.isTrusted) emit(container);
    });

    syncCheckTree(container);
  }
}
