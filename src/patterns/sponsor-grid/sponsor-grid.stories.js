export default {
  title: "Patterns/Sponsor Grid",
};

const COPY = {
  en: {
    tier: "Community Partners",
    s1: "SMUD",
    s2: "Cosumnes CSD",
    s3: "City of Elk Grove",
    s4: "Sacramento Asian Chamber",
  },
  vi: {
    tier: "Đối Tác Cộng Đồng",
    s1: "SMUD",
    s2: "Cosumnes CSD",
    s3: "Thành Phố Elk Grove",
    s4: "Phòng Thương Mại Á Châu Sacramento",
  },
};

export const Grid = {
  render: (_args, { globals }) => {
    const t = COPY[globals.locale] || COPY.en;
    return `
      <section class="ls-sponsor-tier">
        <h2 class="ls-sponsor-tier-heading">${t.tier}</h2>
        <div class="ls-sponsor-grid">
          <a class="ls-sponsor-card" href="#smud"><span>${t.s1}</span></a>
          <a class="ls-sponsor-card" href="#ccsd"><span>${t.s2}</span></a>
          <a class="ls-sponsor-card" href="#eg"><span>${t.s3}</span></a>
          <a class="ls-sponsor-card ls-sponsor-card--on-dark" style="--ls-sponsor-card-bg: var(--ls-surface-raised)" href="#sac"><span>${t.s4}</span></a>
        </div>
      </section>
    `;
  },
};
