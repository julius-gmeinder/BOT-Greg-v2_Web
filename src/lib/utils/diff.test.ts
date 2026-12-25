import { describe, expect, it } from "vitest";
import { buildDiff } from "./diff.ts";

describe("buildDiff", () => {
    it("returns nothing without a change", () => {
        const fields = [{ label: "Pause alerts", value: "off" }];

        expect(buildDiff(fields, [...fields])).toEqual([]);
    });

    it("returns only the changed value", () => {
        const before = [
            { label: "Match alerts", value: "off" },
            { label: "Result alerts", value: "off" },
        ];
        const after = [
            { label: "Result alerts", value: "#cs2-results" },
            { label: "Match alerts", value: "off" },
        ];

        expect(buildDiff(before, after)).toEqual([{ label: "Result alerts", before: "off", after: "#cs2-results" }]);
    });

    it("shows a switch from on to off", () => {
        const diff = buildDiff([{ label: "Censor results", value: "on" }], [{ label: "Censor results", value: "off" }]);

        expect(diff).toEqual([{ label: "Censor results", before: "on", after: "off" }]);
    });
});
