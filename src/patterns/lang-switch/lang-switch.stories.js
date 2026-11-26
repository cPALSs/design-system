export default {
  title: "Patterns/Lang Switch",
};

export const EnViToggle = {
  render: (_args, { globals }) => {
    const code = (globals.locale || "en").toUpperCase();
    return `
      <div class="ls-lang-switch">
        <button type="button" class="ls-lang-toggle" data-ls-lang-toggle aria-label="Switch language">
          <span class="ls-lang-code" aria-hidden="true">${code}</span>
        </button>
      </div>
    `;
  },
};
