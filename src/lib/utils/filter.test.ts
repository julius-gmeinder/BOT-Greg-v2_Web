import { describe, expect, it } from "vitest";
import type { FilterProps } from "#lib/models/index.ts";
import {
    buildFilterName,
    buildFilterTitle,
    buildFilterRoleName,
    getTierName,
    isDefaultFilter,
    maxFilters,
} from "./filter.ts";

const empty: FilterProps = { team: null, event: null, eventTier: null, vrsRank: null, hltvCoverage: null };

describe("filter utils", () => {
    it("names tier 0 Major", () => {
        expect(getTierName(0)).toBe("Major");
        expect(getTierName(null)).toBeNull();
        expect(buildFilterName({ ...empty, eventTier: 0 })).toBe("Major");
        expect(buildFilterRoleName({ ...empty, eventTier: 0 })).toBe("⭕ Alerts: Major");
    });

    it("joins the parts in a fixed order", () => {
        const filter = { team: "Vitality", event: "IEM Cologne", eventTier: 1, vrsRank: 20, hltvCoverage: true };

        expect(buildFilterName(filter)).toBe("Vitality, IEM Cologne, S-Tier, Top 20, HLTV covered");
        expect(buildFilterName({ ...empty, hltvCoverage: false })).toBe("Not HLTV covered");
    });

    it("names an empty filter All matches", () => {
        expect(buildFilterName(empty)).toBe("All matches");
    });

    it("cuts long role names to exactly 100 characters", () => {
        const name = buildFilterRoleName({ ...empty, event: "x".repeat(128) });

        expect(name).toHaveLength(100);
        expect(name.endsWith("x…")).toBe(true);
    });

    it("knows the default filter", () => {
        expect(isDefaultFilter({ ...empty, hltvCoverage: true })).toBe(true);
        expect(isDefaultFilter({ ...empty, hltvCoverage: true, eventTier: 0 })).toBe(false);
        expect(maxFilters).toBe(20);
    });
});

describe("buildFilterTitle", () => {
    it.each([
        [0, "Major"],
        [1, "S-Tier or higher"],
        [null, "All matches"],
    ])("says that better tiers fit too (tier %s)", (eventTier, title) => {
        const filter = { team: null, event: null, eventTier, vrsRank: null, hltvCoverage: null };

        expect(buildFilterTitle(filter)).toBe(title);
    });
});
