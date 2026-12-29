import { afterEach, describe, expect, it, vi } from "vitest";
import type { ScheduleMatch } from "#lib/models/index.ts";
import { getMatches } from "./api/schedule.ts";
import { buildMatchPreview, getMatchPreview } from "./match-preview.ts";

vi.mock("./api/schedule.ts", () => ({ getMatches: vi.fn() }));

const now = Date.parse("2026-01-01T12:00:00Z");

const match = (teamX: string | null, startsAt: string, isLive = false): ScheduleMatch => ({
    teamX,
    teamY: "FaZe",
    event: "Major",
    startsAt,
    isLive,
});

afterEach(() => {
    vi.mocked(getMatches).mockReset();
});

describe("buildMatchPreview", () => {
    it("has the next match, the longest running live match and the count", () => {
        const preview = buildMatchPreview(
            [
                match("later", "2026-01-01T18:00:00Z"),
                match("next", "2026-01-01T14:00:00Z"),
                match("live 2", "2026-01-01T11:30:00Z", true),
                match("live 1", "2026-01-01T10:00:00Z", true),
            ],
            now,
        );

        expect(preview).toEqual({
            next: { teamX: "next", teamY: "FaZe", event: "Major", startsAt: "2026-01-01T14:00:00Z" },
            live: { teamX: "live 1", teamY: "FaZe", event: "Major", startsAt: "2026-01-01T10:00:00Z" },
            count: 2,
        });
    });

    it.each([
        ["unknown teams", match(null, "2026-01-01T14:00:00Z")],
        ["live matches with unknown teams", match(null, "2026-01-01T11:00:00Z", true)],
        ["matches that started since the api cached them", match("a", "2026-01-01T11:59:00Z")],
        ["matches in more than 24 hours", match("a", "2026-01-02T12:30:00Z")],
    ])("skips %s", (_, entry) => {
        expect(buildMatchPreview([entry], now)).toEqual({ next: null, live: null, count: 0 });
    });
});

describe("getMatchPreview", () => {
    it("is null if the api does not answer", async () => {
        vi.mocked(getMatches).mockRejectedValue(new Error("502"));

        expect(await getMatchPreview("1")).toBeNull();
    });
});
