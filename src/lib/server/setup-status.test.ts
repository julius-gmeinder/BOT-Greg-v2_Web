import { describe, expect, it } from "vitest";
import type { Role } from "#lib/models/index.ts";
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
        filterCount: 2,
        roles,
        member: { userId: "bot", roleIds: ["greg"] },
        gregRoleIds: ["alert"],
        ...changes,
    };
}

function item(data: SetupInput, id: string) {
    return getSetupStatus(data).items.find((entry) => entry.id === id);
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
    it("is set up, off by choice is no problem", () => {
        const status = getSetupStatus(input({ filterCount: 0 }));

        expect(status).toMatchObject({ summary: "Everything is set up", problems: 0 });
        expect(item(input(), "resultAlerts")).toMatchObject({ state: "neutral", value: "Off" });
    });

    it("counts both alerts off once", () => {
        const data = input(channels(null, null));

        expect(getSetupStatus(data).summary).toBe("1 thing needs your attention");
        expect(item(data, "matchAlerts")?.state).toBe("problem");
    });

    it("marks missing channels, channels without permission and paused alerts", () => {
        const data = input({ ...channels("999", "2"), settings: { ...input().settings, alertsPaused: true } });

        expect(item(data, "matchAlerts")?.value).toEqual({ channel: null });
        expect(item(data, "resultAlerts")).toMatchObject({ state: "problem", value: { channel: "locked" } });
        expect(getSetupStatus(data).summary).toBe("3 things need your attention");
    });

    it.each([
        [{ gregRoleIds: ["gone"] }, "Roles missing in Discord"],
        [{ member: { userId: "bot", roleIds: [] } }, "Greg cant manage roles"],
        [{ roles: [role("guild", 0), role("greg", 1, manageRoles), role("alert", 3)] }, "Greg cant manage his roles"],
    ])("finds broken roles (%#)", (changes, value) => {
        expect(item(input(changes), "roleManagement")).toMatchObject({ state: "problem", value });
    });

    it("ignores roles while the role management is off", () => {
        const data = input({ settings: { ...input().settings, roleManagement: false }, gregRoleIds: ["gone"] });

        expect(item(data, "roleManagement")).toMatchObject({ state: "neutral", value: "Off" });
    });
});
