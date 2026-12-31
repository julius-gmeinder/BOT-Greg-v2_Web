import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Filter, GuildSettings } from "#lib/models/index.ts";
import { getAlertConfig } from "./api/alerts.ts";
import { getFilters } from "./api/filters.ts";
import { getSettings } from "./api/settings.ts";
import { getGuildSummary } from "./guild-summary.ts";

vi.mock("./api/alerts.ts", () => ({ getAlertConfig: vi.fn() }));
vi.mock("./api/filters.ts", () => ({ getFilters: vi.fn() }));
vi.mock("./api/settings.ts", () => ({ getSettings: vi.fn() }));

const settings: GuildSettings = {
    alertsPaused: false,
    mentionOnDelays: false,
    mentionOnResults: false,
    censorResults: false,
    roleManagement: false
};

beforeEach(() => {
    vi.mocked(getAlertConfig).mockResolvedValue({
        matchAlertsChannelDiscordId: "1",
        resultAlertsChannelDiscordId: null,
        alertRoleDiscordId: null
    });
    vi.mocked(getSettings).mockResolvedValue(settings);
    vi.mocked(getFilters).mockResolvedValue([{}, {}] as Filter[]);
});

describe("getGuildSummary", () => {
    it("has the alerts and the amount of filters", async () => {
        expect(await getGuildSummary("1")).toEqual({ matchAlerts: "on", resultAlerts: "off", filterCount: 2 });
    });

    it("only shows alerts as paused that would be on", async () => {
        vi.mocked(getSettings).mockResolvedValue({ ...settings, alertsPaused: true });

        expect(await getGuildSummary("1")).toMatchObject({ matchAlerts: "paused", resultAlerts: "off" });
    });

    it("is null if the api does not answer", async () => {
        vi.mocked(getFilters).mockRejectedValue(new Error("502"));

        expect(await getGuildSummary("1")).toBeNull();
    });
});
