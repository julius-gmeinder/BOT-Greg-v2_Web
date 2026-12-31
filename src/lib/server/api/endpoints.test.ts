import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setAlertConfig } from "./alerts.ts";
import { getSuggestions } from "./autocomplete.ts";
import { addFilter, deleteFilters, getFilters } from "./filters.ts";
import { getKnownGuildIds, resetGuild } from "./guilds.ts";
import { addRoleLink, deleteRoleLink, getRoleLinksTree } from "./role-links.ts";
import { getGregRoleIds } from "./roles.ts";
import { getMatches } from "./schedule.ts";
import { getSettings, setSettings } from "./settings.ts";

vi.mock("$app/env/private", () => ({ API_BASE: "http://api.test/" }));
vi.mock("$app/server", () => ({ getRequestEvent: () => ({ locals: { session: null } }) }));

const fetchMock = vi.fn<typeof fetch>();

const props = { team: null, event: null, eventTier: 0, vrsRank: null, hltvCoverage: null };

function lastCall() {
    const [url, init] = fetchMock.mock.calls[0];
    const body = init?.body === undefined ? undefined : (JSON.parse(init.body as string) as unknown);

    return { method: init?.method ?? "GET", url: (url as string).replace("http://api.test/api/", ""), body };
}

beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
    fetchMock.mockImplementation(() => Promise.resolve(Response.json([])));
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
});

describe("api endpoints", () => {
    it.each([
        [() => getSettings("1"), "GET", "Settings?guildDiscordId=1", undefined],
        [() => getGregRoleIds("1"), "GET", "Roles?guildDiscordId=1", undefined],
        [() => getRoleLinksTree("1"), "GET", "RoleLinks/tree?guildDiscordId=1", undefined],
        [() => getMatches("1"), "GET", "Schedule/matches?guildDiscordId=1", undefined],
        [() => getSuggestions("events", "a b"), "GET", "Autocomplete/events?input=a+b", undefined],
        [() => resetGuild("1"), "PUT", "Guilds/reset?guildDiscordId=1", undefined],
        [() => getKnownGuildIds(["1", "2"]), "POST", "Guilds/known", ["1", "2"]],
        [() => addFilter("1", props, null), "POST", "Filters", { guildDiscordId: "1", roleDiscordId: null, ...props }],
        [() => deleteFilters("1", ["f"]), "DELETE", "Filters", { guildDiscordId: "1", filterIds: ["f"] }],
        [
            () => addRoleLink("1", "2", "3"),
            "POST",
            "RoleLinks",
            { guildDiscordId: "1", botRoleDiscordId: "2", linkedRoleDiscordId: "3" }
        ],
        [() => deleteRoleLink("2", "3"), "DELETE", "RoleLinks", { botRoleDiscordId: "2", linkedRoleDiscordId: "3" }]
    ])("calls %s", async (call, method, url, body) => {
        await call();

        expect(lastCall()).toEqual({ method, url, body });
    });

    it("sends all settings", async () => {
        const settings = {
            alertsPaused: false,
            mentionOnDelays: true,
            mentionOnResults: true,
            censorResults: false,
            roleManagement: true,
            alertRoleDiscordId: "5",
            filterRoles: [{ filterId: "f", roleDiscordId: "6" }]
        };

        await setSettings("1", settings);

        expect(lastCall()).toEqual({ method: "POST", url: "Settings?guildDiscordId=1", body: settings });
    });

    it("never sends the alert role with the alert config", async () => {
        const config = { matchAlertsChannelDiscordId: "2", resultAlertsChannelDiscordId: null };

        await setAlertConfig("1", { ...config, alertRoleDiscordId: "9" } as typeof config);

        expect(lastCall().body).toEqual(config);
    });

    it("maps the filters", async () => {
        const filter = { id: "f", nr: 1, roleDiscordId: null, eventEnded: false, ...props };
        fetchMock.mockResolvedValue(Response.json([{ ...filter, eventTierString: "Major" }]));

        expect(await getFilters("1")).toEqual([filter]);
    });

    it("maps the matches, times without an offset are utc", async () => {
        const base = {
            matchId: "m",
            teamX: { name: "NaVi", players: [] },
            teamY: null,
            isLive: false,
            eventName: "Major"
        };
        fetchMock.mockResolvedValue(
            Response.json([
                { ...base, dateTime: "2026-01-01T18:00:00" },
                { ...base, dateTime: "2026-01-01T18:00:00Z" }
            ])
        );

        const match = { teamX: "NaVi", teamY: null, event: "Major", startsAt: "2026-01-01T18:00:00Z", isLive: false };
        expect(await getMatches("1")).toEqual([match, match]);
    });

    it("does not call the api for an empty guild list", async () => {
        expect(await getKnownGuildIds([])).toEqual([]);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it("throws 502 if the known guilds cannot be loaded", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 500 }));

        await expect(getKnownGuildIds(["1"])).rejects.toMatchObject({ status: 502 });
    });

    it.each([
        [() => addFilter("1", props, null), "limit", "20 filters"],
        [() => addFilter("1", props, null), "duplicate", "filter"],
        [() => addRoleLink("1", "2", "3"), "limit", "20 role links"],
        [() => addRoleLink("1", "2", "3"), "duplicate", "linked"]
    ])("has a specific text (%#)", async (call, code, text) => {
        fetchMock.mockResolvedValue(new Response(code, { status: 409 }));

        expect(await call()).toHaveProperty("message", expect.stringContaining(text));
    });

    it("does not say greg is missing if a role link is gone", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 404 }));

        const result = await deleteRoleLink("2", "3");

        expect(result).toHaveProperty("message", expect.stringContaining("reload"));
    });
});
