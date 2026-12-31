import { describe, expect, it } from "vitest";
import { validateAlertConfig } from "./alert-config.ts";

function form(fields: Record<string, string>): FormData {
    const data = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        data.set(key, value);
    }

    return data;
}

describe("validateAlertConfig", () => {
    it("accepts channel ids", () => {
        const result = validateAlertConfig(form({ matchChannelId: "123", resultChannelId: "9".repeat(22) }));

        expect(result).toEqual({ matchAlertsChannelDiscordId: "123", resultAlertsChannelDiscordId: "9".repeat(22) });
    });

    it("turns empty and missing fields into null", () => {
        expect(validateAlertConfig(form({ matchChannelId: "" }))).toEqual({
            matchAlertsChannelDiscordId: null,
            resultAlertsChannelDiscordId: null
        });
    });

    it.each(["abc", "12a", " 12", "-1", "1".repeat(23)])("rejects %j", id => {
        expect(typeof validateAlertConfig(form({ matchChannelId: id }))).toBe("string");
        expect(typeof validateAlertConfig(form({ resultChannelId: id }))).toBe("string");
    });
});
