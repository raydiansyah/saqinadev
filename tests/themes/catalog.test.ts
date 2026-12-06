import { describe, expect, it } from "vitest";
import {
  isTheme,
  THEME_CATEGORIES,
  THEME_TIER,
  THEME_TOKENS,
  UI_THEMES,
} from "@/content/ui-themes";
import { THEME_COPY } from "@/content/ui-themes-copy";

describe("design themes", () => {
  it("has exactly 21 themes, each with a tier and tokens", () => {
    expect(UI_THEMES).toHaveLength(21);
    for (const id of UI_THEMES) {
      expect(THEME_TIER[id], id).toBeDefined();
      expect(THEME_TOKENS[id], id).toBeDefined();
    }
  });

  it("puts every theme in exactly one category", () => {
    const all = THEME_CATEGORIES.flatMap((c) => [...c.themes]);
    expect(all).toHaveLength(21);
    expect(new Set(all)).toEqual(new Set(UI_THEMES));
  });

  it("names every theme, category and tier in English and Indonesian", () => {
    for (const locale of ["en", "id"] as const) {
      const copy = THEME_COPY[locale];
      for (const id of UI_THEMES) {
        const theme = copy.themes[id];
        expect(theme?.name, `${locale} ${id}`).toBeTruthy();
        expect(theme?.summary, `${locale} ${id}`).toBeTruthy();
        expect(theme?.bestFor, `${locale} ${id}`).toBeTruthy();
      }
      for (const c of THEME_CATEGORIES) expect(copy.themeCategories[c.id]).toBeTruthy();
      for (const tier of ["recommended", "available", "concept"] as const)
        expect(copy.themeTiers[tier].label).toBeTruthy();
    }
  });

  it("recognises only known ids", () => {
    expect(isTheme("modern-dark")).toBe(true);
    expect(isTheme("comic-sans")).toBe(false);
  });
});
