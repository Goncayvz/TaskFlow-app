import {
    createContext,
    useContext,
    useLayoutEffect,
    useMemo,
    type PropsWithChildren,
} from "react";
import { useProgression } from "./ProgressionContext";

export const THEME_IDS = [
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
] as const;

export type ThemeId = (typeof THEME_IDS)[number];
export type BackgroundId = "background-aurora" | "background-forest";

interface ThemeContextValue {
    activeThemeId: ThemeId | null;
    activeBackgroundId: BackgroundId | null;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function resolveThemeId(itemId: string | null): ThemeId | null {
    return THEME_IDS.find((themeId) => themeId === itemId) ?? null;
}

export function resolveBackgroundId(
    itemId: string | null
): BackgroundId | null {
    if (itemId === "background-aurora" || itemId === "background-forest") {
        return itemId;
    }

    return null;
}

export function ThemeProvider({ children }: PropsWithChildren) {
    const { activeStoreItems } = useProgression();
    const activeThemeId = resolveThemeId(activeStoreItems.themes);
    const activeBackgroundId = resolveBackgroundId(
        activeStoreItems.backgrounds
    );

    useLayoutEffect(() => {
        const root = document.documentElement;

        if (activeThemeId) {
            root.dataset.theme = activeThemeId;
        } else {
            delete root.dataset.theme;
        }

        if (activeBackgroundId) {
            root.dataset.background = activeBackgroundId;
        } else {
            delete root.dataset.background;
        }
    }, [activeThemeId, activeBackgroundId]);

    const value = useMemo(
        () => ({ activeThemeId, activeBackgroundId }),
        [activeThemeId, activeBackgroundId]
    );

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error("useTheme must be used within ThemeProvider");
    }

    return context;
}
