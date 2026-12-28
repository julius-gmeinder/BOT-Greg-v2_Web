import { describe, expect, it } from "vitest";
import { matchesName } from "./search.ts";

describe("matchesName", () => {
    it("finds a part of the name in any case", () => {
        expect(matchesName("CS2 Fans", "fan")).toBe(true);
        expect(matchesName("CS2 Fans", "mods")).toBe(false);
    });

    it("finds everything without a query", () => {
        expect(matchesName("general", " ")).toBe(true);
        expect(matchesName("general", "#")).toBe(true);
    });

    it("ignores the # and @ in front and the dashes", () => {
        expect(matchesName("cs2-matches", "#cs2 matches")).toBe(true);
        expect(matchesName("CS2 Fans", "@cs2")).toBe(true);
        expect(matchesName("#1 fans", "#1")).toBe(true);
    });
});
