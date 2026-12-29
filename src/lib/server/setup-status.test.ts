import { describe, expect, it } from "vitest";
import type { Filter, Role } from "#lib/models/index.ts";
import { getSetupStatus, type SetupInput } from "./setup-status.ts";

const role = (id: string, position: number, permissions = "0"): Role => ({
    id,
    name: id,
    color: 0,
    position,
    permissions,
    isBooster: false,
});

const manageRoles = String(1n << 28n);
const roles = [role("guild", 0), role("greg", 5, manageRoles), role("alert", 1)];

const filter = (event: string, eventEnded: boolean): Filter => ({
    id: event,
    nr: 1,
    roleDiscordId: null,
    eventEnded,
    team: null,
    event,
    eventTier: null,
    vrsRank: null,
    hltvCoverage: null,
});

function input(changes: Partial<SetupInput> = {}): SetupInput {
    return {
        guildId: "guild",
        config: { matchAlertChannelDiscordId: "1", resultAlertChannelDiscordId: null, alertRoleDiscordId: "alert" },
        channels: [
            { id: "1", name: "matches", canSend: true },
            { id: "2", name: "locked", canSend: false },
        ],
        settings: {
            alertsPaused: false,
            mentionOnDelays: false,
            mentionOnResults: false,
            censorResults: false,
            roleManagement: true,
        },
        filters: [filter("Major", false)],
        roles,
        member: { userId: "bot", roleIds: ["greg"] },
        gregRoleIds: ["alert"],
        ...changes,
    };
}

function titles(changes: Partial<SetupInput> = {}) {
    return getSetupStatus(input(changes)).map((item) => item.title);
}

function channels(match: string | null, result: string | null): Partial<SetupInput> {
    return {
        config: {
            matchAlertChannelDiscordId: match,
            resultAlertChannelDiscordId: result,
            alertRoleDiscordId: "alert",
        },
    };
}

describe("getSetupStatus", () => {
    it("is empty if everything works, off by choice is no problem", () => {
        // the result alerts are off
        expect(titles()).toEqual([]);
        expect(titles({ settings: { ...input().settings, roleManagement: false } })).toEqual([]);
    });

    it("has both alerts off once, even if they are paused too", () => {
        const settings = { ...input().settings, alertsPaused: true };

        expect(titles({ ...channels(null, null), settings })).toEqual(["Both alerts are off"]);
    });

    it("has missing channels, channels without permission and paused alerts", () => {
        const changes = { ...channels("999", "2"), settings: { ...input().settings, alertsPaused: true } };

        expect(titles(changes)).toEqual([
            "The channel for match alerts was deleted",
            "Greg cant send result alerts in",
            "Alerts are paused",
        ]);
        expect(getSetupStatus(input(changes))[1].channel).toBe("locked");
    });

    it("has no filters as a hint, after the problems", () => {
        const items = getSetupStatus(input({ ...channels(null, null), filters: [] }));

        expect(items.map((item) => item.type)).toEqual(["problem", "hint"]);
    });

    it("has filters with an event that is over", () => {
        const filters = [filter("Major", false), filter("IEM Katowice", true)];

        expect(titles({ filters })).toEqual(['Filter "IEM Katowice": the event is over']);
    });

    it.each([
        [{ gregRoleIds: ["gone"] }, "Roles of Greg are missing in Discord"],
        [{ member: { userId: "bot", roleIds: [] } }, "Greg cant manage roles"],
        [{ roles: [role("guild", 0), role("greg", 1, manageRoles), role("alert", 3)] }, "Greg cant manage his roles"],
    ])("finds broken roles (%#)", (changes, title) => {
        expect(titles(changes)).toEqual([title]);
    });

    it("ignores roles while the role management is off", () => {
        const settings = { ...input().settings, roleManagement: false };

        expect(titles({ settings, gregRoleIds: ["gone"] })).toEqual([]);
    });
});
