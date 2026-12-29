import { describe, expect, it } from "vitest";
import { formatTimeUntil } from "./relative-time.ts";

const now = Date.parse("2026-01-01T12:00:00Z");

describe("formatTimeUntil", () => {
    it.each([
        ["2026-01-01T11:00:00Z", "now"],
        ["2026-01-01T12:01:00Z", "in 1 minute"],
        ["2026-01-01T12:59:00Z", "in 59 minutes"],
        ["2026-01-01T13:00:00Z", "in 1 hour"],
        ["2026-01-02T11:50:00Z", "in 24 hours"],
    ])("%s is %s", (iso, text) => {
        expect(formatTimeUntil(iso, now)).toBe(text);
    });
});
