export default {
  title: "Patterns/Nav Shell",
  parameters: { layout: "fullscreen" },
};

const COPY = {
  en: {
    brand: "Elk Grove Lunar New Year Tết",
    about: "About",
    history: "History",
    blog: "Blog",
    production: "Production",
    team: "Team",
    sponsorship: "Sponsorship",
    visit: "Visit",
    food: "Food menu",
    vendors: "Vendors",
    resources: "Resources",
    season: "Lunar New Year Season",
  },
  vi: {
    brand: "Hội Chợ Tết Elk Grove",
    about: "Giới thiệu",
    history: "Lịch sử",
    blog: "Tin tức",
    production: "Tổ chức",
    team: "Ban tổ chức",
    sponsorship: "Tài trợ",
    visit: "Tham dự",
    food: "Thực đơn ẩm thực",
    vendors: "Gian hàng",
    resources: "Tài nguyên",
    season: "Lịch Tết Nguyên Đán",
  },
};

function navMarkup(t, open = false) {
  return `
    <div class="ls-nav-wrap">
      <nav class="ls-nav${open ? " ls-is-open" : ""}" data-ls-nav aria-label="Main">
        <div class="ls-nav-bar">
          <a class="ls-nav-brand" href="#home">${t.brand}</a>
          <div class="ls-nav-end">
            <button type="button" class="ls-nav-toggle" data-ls-nav-toggle aria-expanded="${open ? "true" : "false"}" aria-controls="ls-story-drawer">
              <span class="ls-nav-toggle-bars" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="ls-sr-only">Open menu</span>
            </button>
          </div>
        </div>
        <div class="ls-nav-backdrop" data-ls-nav-backdrop ${open ? "" : "hidden"} aria-hidden="${open ? "false" : "true"}"></div>
        <div id="ls-story-drawer" class="ls-nav-drawer" data-ls-nav-drawer aria-hidden="${open ? "false" : "true"}">
          <div class="ls-nav-drawer-tools">
            <button type="button" class="ls-icon-btn" data-ls-scheme-toggle aria-label="Color theme"></button>
          </div>
          <div class="ls-nav-links">
            <div class="ls-nav-group">
              <a class="ls-nav-parent" href="#about">${t.about}</a>
              <div class="ls-nav-submenu">
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#history">${t.history}</a></div>
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#blog">${t.blog}</a></div>
              </div>
            </div>
            <div class="ls-nav-group ls-is-active">
              <a class="ls-nav-parent" href="#production" aria-current="page">${t.production}</a>
              <div class="ls-nav-submenu">
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#team" aria-current="page">${t.team}</a></div>
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#sponsorship">${t.sponsorship}</a></div>
              </div>
            </div>
            <div class="ls-nav-group">
              <a class="ls-nav-parent" href="#visit">${t.visit}</a>
              <div class="ls-nav-submenu">
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#food">${t.food}</a></div>
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#vendors">${t.vendors}</a></div>
              </div>
            </div>
            <div class="ls-nav-group">
              <a class="ls-nav-parent" href="#resources">${t.resources}</a>
              <div class="ls-nav-submenu">
                <div class="ls-nav-sublink-wrap"><a class="ls-nav-sublink" href="#season">${t.season}</a></div>
              </div>
            </div>
          </div>
          <div class="ls-nav-drawer-footer">
            <a class="ls-link" href="mailto:contact@eglny.com">contact@eglny.com</a>
          </div>
        </div>
      </nav>
    </div>
  `;
}

export const Default = {
  name: "Desktop",
  render: (_args, { globals }) => navMarkup(COPY[globals.locale] || COPY.en, false),
  globals: { viewport: { value: "desktop1280", isRotated: false } },
};

export const MobileDrawerOpen = {
  render: (_args, { globals }) =>
    `<div style="min-height:420px">${navMarkup(COPY[globals.locale] || COPY.en, true)}</div>`,
  globals: { viewport: { value: "mobile375", isRotated: false } },
};
