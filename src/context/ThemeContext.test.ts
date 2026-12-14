import { describe, expect, it } from "vitest";
import {
    resolveBackgroundId,
    resolveThemeId,
    THEME_IDS,
} from "./ThemeContext";

describe("theme store item IDs", () => {
    it("resolves every catalog theme and falls back for unknown values", () => {
        expect(THEME_IDS).toEqual([
            "theme-midnight",
            "theme-violet",
            "theme-abyssal",
            "theme-steampunk",
            "theme-atlantis",
            "theme-alchemist",
            "theme-eldergrove",
            "theme-crystal-cave",
            "theme-dragon-realm",
            "theme-enchanted-library",
            "theme-moon-palace",
            "theme-astral-observatory",
        ]);
        for (const themeId of THEME_IDS) {
            expect(resolveThemeId(themeId)).toBe(themeId);
        }
        expect(resolveThemeId(null)).toBeNull();
        expect(resolveThemeId("theme-missing")).toBeNull();
    });

    it("resolves background IDs independently from theme IDs", () => {
        expect(resolveBackgroundId("background-aurora")).toBe(
            "background-aurora"
        );
        expect(resolveBackgroundId("background-forest")).toBe(
            "background-forest"
        );
        expect(resolveBackgroundId(null)).toBeNull();
        expect(resolveBackgroundId("theme-midnight")).toBeNull();
    });
});
