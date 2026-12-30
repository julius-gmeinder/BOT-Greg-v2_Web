import { describe, expect, it } from "vitest";
import { validateFilter } from "./filter.ts";

function form(fields: Record<string, string>): FormData {
    const data = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        data.set(key, value);
    }

    return data;
}

const empty = { team: null, event: null, eventTier: null, vrsRank: null, hltvCoverage: null };

describe("validateFilter", () => {
    it("needs at least one property", () => {
        expect(typeof validateFilter(form({}))).toBe("string");
        expect(typeof validateFilter(form({ team: "", event: "", eventTier: "", vrsRank: "", hltvCoverage: "" }))).toBe(
            "string"
        );
    });

    it("accepts tier 0 (Major) alone", () => {
        expect(validateFilter(form({ eventTier: "0" }))).toEqual({ ...empty, eventTier: 0 });
    });

    it("reads every property", () => {
        const fields = { team: "Vitality", event: "IEM", eventTier: "4", vrsRank: "20", hltvCoverage: "false" };

        expect(validateFilter(form(fields))).toEqual({
            team: "Vitality",
            event: "IEM",
            eventTier: 4,
            vrsRank: 20,
            hltvCoverage: false
        });
        expect(validateFilter(form({ hltvCoverage: "true" }))).toEqual({ ...empty, hltvCoverage: true });
    });

    it.each([
        ["team", "x".repeat(64), true],
        ["team", "x".repeat(65), false],
        ["event", "x".repeat(128), true],
        ["event", "x".repeat(129), false],
        ["vrsRank", "1", true],
        ["vrsRank", "1000", true],
        ["vrsRank", "0", false],
        ["vrsRank", "1001", false],
        ["vrsRank", "abc", false],
        ["vrsRank", "1.5", false],
        ["eventTier", "5", false],
        ["eventTier", "-1", false],
        ["hltvCoverage", "yes", false]
    ])("%s = %j valid: %s", (key, value, valid) => {
        expect(typeof validateFilter(form({ [key]: value })) === "object").toBe(valid);
    });
});
