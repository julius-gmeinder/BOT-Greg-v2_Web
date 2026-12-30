import { describe, expect, it } from "vitest";
import { validateSettings } from "./settings.ts";

function form(fields: Record<string, string>): FormData {
    const data = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        data.set(key, value);
    }

    return data;
}

describe("validateSettings", () => {
    it("only returns the sent settings", () => {
        const result = validateSettings(form({ alertsPaused: "true", roleManagement: "false", other: "x" }));

        expect(result).toEqual({ alertsPaused: true, roleManagement: false });
    });

    it("rejects other values", () => {
        expect(typeof validateSettings(form({ censorResults: "on" }))).toBe("string");
        expect(typeof validateSettings(form({ censorResults: "" }))).toBe("string");
    });
});
