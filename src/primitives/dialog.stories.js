export default {
  title: "Primitives/Dialog",
};

const COPY = {
  en: {
    openBtn: "Open native dialog",
    title: "Confirm load-in slot",
    body: "Friday afternoon load-in lets you stage canopy weights early. Vehicles must clear the lawn by 6:00 PM.",
    cancel: "Cancel",
    confirm: "Save load-in slot",
  },
  vi: {
    openBtn: "Mở hộp thoại xác nhận",
    title: "Xác nhận giờ dựng gian hàng",
    body: "Dựng gian hàng chiều thứ Sáu giúp quý vị chuẩn bị khung lều sớm. Xe cộ cần rời bãi cỏ trước 6:00 chiều.",
    cancel: "Hủy",
    confirm: "Lưu lịch dựng gian hàng",
  },
};

export const DialogCardPreview = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <div class="ls-dialog-card" role="dialog" aria-labelledby="ls-dlg-title">
        <div class="ls-dialog-header">
          <h2 class="ls-dialog-title" id="ls-dlg-title">${t.title}</h2>
          <button type="button" class="ls-icon-btn" aria-label="${t.cancel}">✕</button>
        </div>
        <div class="ls-dialog-body">
          <p style="margin:0">${t.body}</p>
        </div>
        <div class="ls-dialog-actions">
          <button type="button" class="ls-btn ls-btn--tertiary ls-btn--sm">${t.cancel}</button>
          <button type="button" class="ls-btn ls-btn--primary ls-btn--sm">${t.confirm}</button>
        </div>
      </div>
    `;
  },
};

export const NativeModalDialog = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    const wrap = document.createElement("div");
    wrap.innerHTML = `
      <button type="button" class="ls-btn ls-btn--secondary" data-open-demo>${t.openBtn}</button>
      <dialog class="ls-dialog" aria-labelledby="ls-native-dlg-title">
        <div class="ls-dialog-inner">
          <div class="ls-dialog-header">
            <h2 class="ls-dialog-title" id="ls-native-dlg-title">${t.title}</h2>
            <button type="button" class="ls-icon-btn" data-close-demo aria-label="${t.cancel}">✕</button>
          </div>
          <div class="ls-dialog-body"><p style="margin:0">${t.body}</p></div>
          <div class="ls-dialog-actions">
            <button type="button" class="ls-btn ls-btn--tertiary ls-btn--sm" data-close-demo>${t.cancel}</button>
            <button type="button" class="ls-btn ls-btn--primary ls-btn--sm" data-close-demo>${t.confirm}</button>
          </div>
        </div>
      </dialog>
    `;
    const dlg = wrap.querySelector("dialog");
    wrap.querySelector("[data-open-demo]").addEventListener("click", () => dlg.showModal());
    wrap.querySelectorAll("[data-close-demo]").forEach((b) => b.addEventListener("click", () => dlg.close()));
    return wrap;
  },
};
