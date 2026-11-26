import { withThemeByDataAttribute } from "@storybook/addon-themes";
import "../src/lsds.css";
import "../src/fonts/metropolis.css";
import "../src/themes/caphe.css";
import "../src/themes/vermillion.css";
import "../src/themes/verdant.css";
import "../src/themes/midtown.css";
import { initAll } from "../src/lsds.js";

/** @type { import('@storybook/html-vite').Preview } */
const preview = {
  globalTypes: {
    scheme: {
      description: "Color scheme (light / dark)",
      toolbar: {
        title: "Scheme",
        icon: "mirror",
        items: [
          { value: "dark", title: "Dark" },
          { value: "light", title: "Light" },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: "Sample copy language",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", right: "EN", title: "English" },
          { value: "vi", right: "VI", title: "Tiếng Việt" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "Vermillion",
    scheme: "dark",
    locale: "en",
  },
  parameters: {
    controls: { expanded: true },
    layout: "padded",
    viewport: {
      options: {
        mobile375: { name: "Mobile 375px", styles: { width: "375px", height: "812px" } },
        tablet768: { name: "Tablet 768px", styles: { width: "768px", height: "1024px" } },
        desktop1280: { name: "Desktop 1280px", styles: { width: "1280px", height: "900px" } },
      },
    },
    a11y: {
      test: "todo",
    },
  },
  decorators: [
    withThemeByDataAttribute({
      themes: {
        "Cà phê": "caphe",
        Vermillion: "vermillion",
        Verdant: "verdant",
        Midtown: "midtown",
      },
      defaultTheme: "Vermillion",
      attributeName: "data-ls-theme",
    }),
    (Story, context) => {
      const themeMap = {
        "Cà phê": "caphe",
        Vermillion: "vermillion",
        Verdant: "verdant",
        Midtown: "midtown",
        caphe: "caphe",
        vermillion: "vermillion",
        verdant: "verdant",
        midtown: "midtown",
      };
      const theme = themeMap[context.globals.theme] || "vermillion";
      const scheme =
        context.globals.scheme ||
        (theme === "vermillion" || theme === "verdant" ? "dark" : "light");
      const locale = context.globals.locale || "en";

      document.documentElement.setAttribute("data-ls-theme", theme);
      document.documentElement.setAttribute("data-ls-scheme", scheme);
      document.documentElement.setAttribute("lang", locale);

      const canvas = document.createElement("div");
      canvas.setAttribute("data-ls-theme", theme);
      canvas.setAttribute("data-ls-scheme", scheme);
      canvas.style.background = "var(--ls-background)";
      canvas.style.color = "var(--ls-foreground)";
      canvas.style.fontFamily = "var(--ls-font-body)";
      canvas.style.padding = "1.25rem";
      canvas.style.minHeight = "120px";
      canvas.style.borderRadius = "var(--ls-radius)";

      const rendered = Story(context);
      if (typeof rendered === "string") {
        canvas.innerHTML = rendered;
      } else if (rendered instanceof Node) {
        canvas.appendChild(rendered);
      }

      queueMicrotask(() => initAll(canvas));
      return canvas;
    },
  ],
};

export default preview;
