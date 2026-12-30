import type { Theme } from "#lib/models/index.ts";

// the theme in the layout data is the one of the first page load. A toggle that gets
// created later (menu, other layout) has to show what was chosen since then
export function currentTheme(loaded: Theme): Theme {
    if (typeof document === "undefined") {
        return loaded;
    }

    return (document.documentElement.dataset.theme as Theme | undefined) ?? loaded;
}
