export default {
  title: "Experimental/Icon",
};

const GROUPS = [
  {
    label: "Social",
    icons: ["instagram", "facebook", "youtube", "tiktok", "spotify", "soundcloud", "linktree", "link"],
  },
  {
    label: "Theme toggle",
    icons: ["sun", "moon"],
  },
  {
    label: "Navigation & UI",
    icons: ["menu", "close", "chevron-down", "chevron-right", "external"],
  },
  {
    label: "Event & metadata",
    icons: ["calendar", "pin", "users"],
  },
  {
    label: "Kinds of work",
    icons: ["music", "book-open", "dance"],
  },
  {
    label: "Status & infobox",
    icons: ["info", "check-circle", "alert-triangle", "alert-circle"],
  },
];

export const Gallery = {
  render: () => `
    <div style="display:grid;gap:1.5rem">
      ${GROUPS.map(
        (g) => `
        <section>
          <h3 style="margin:0 0 0.75rem;font-size:0.8rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ls-muted-foreground)">${g.label}</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(8rem,1fr));gap:0.75rem">
            ${g.icons
              .map(
                (name) => `
              <div class="ls-card" style="padding:0.85rem;display:flex;flex-direction:column;align-items:center;gap:0.5rem">
                <span class="ls-icon ls-icon--${name} ls-icon--lg" aria-hidden="true"></span>
                <code style="font-size:0.75rem;color:var(--ls-muted-foreground)">${name}</code>
              </div>`,
              )
              .join("")}
          </div>
        </section>`,
      ).join("")}
    </div>
  `,
};

export const InControls = {
  render: () => `
    <div style="display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center">
      <a class="ls-btn ls-btn--secondary ls-btn--sm" href="#ig">
        <span class="ls-icon ls-icon--instagram" aria-hidden="true"></span>
        Instagram
      </a>
      <a class="ls-btn ls-btn--secondary ls-btn--sm" href="#fb">
        <span class="ls-icon ls-icon--facebook" aria-hidden="true"></span>
        Facebook
      </a>
      <button type="button" class="ls-btn ls-btn--tertiary ls-btn--sm ls-btn--icon" aria-label="Switch to light theme">
        <span class="ls-icon ls-icon--sun" aria-hidden="true"></span>
      </button>
      <button type="button" class="ls-btn ls-btn--tertiary ls-btn--sm ls-btn--icon" aria-label="Switch to dark theme">
        <span class="ls-icon ls-icon--moon" aria-hidden="true"></span>
      </button>
    </div>
  `,
};
