import type { AlertConfig, Channel, GuildSettings, Member, Role } from "#lib/models/index.ts";
import { canManageRoles, isAboveRoles } from "./discord/permissions.ts";

export type StatusItem = {
    id: "matchAlerts" | "resultAlerts" | "paused" | "filters" | "roleManagement";
    title: string;
    // the config page that changes it
    page: "alerts" | "filters" | "settings";
    // neutral = off by choice, not a problem
    state: "ok" | "neutral" | "problem";
    // channel null = deleted in discord
    value: string | { channel: string | null };
    hint?: string;
};

export type SetupStatus = {
    summary: string;
    problems: number;
    items: StatusItem[];
};

export type SetupInput = {
    guildId: string;
    config: AlertConfig;
    channels: Channel[];
    settings: GuildSettings;
    filterCount: number;
    roles: Role[];
    member: Member;
    gregRoleIds: string[];
};

type Status = Pick<StatusItem, "state" | "value" | "hint">;

export function getSetupStatus(input: SetupInput): SetupStatus {
    const { config, channels, settings } = input;
    const items: StatusItem[] = [
        {
            id: "matchAlerts",
            title: "Match alerts",
            page: "alerts",
            ...getChannelStatus(config.matchAlertChannelDiscordId, channels),
        },
        {
            id: "resultAlerts",
            title: "Result alerts",
            page: "alerts",
            ...getChannelStatus(config.resultAlertChannelDiscordId, channels),
        },
        {
            id: "paused",
            title: "Alerts paused",
            page: "settings",
            ...(settings.alertsPaused
                ? { state: "problem", value: "Paused", hint: "Greg doesnt send any alerts right now" }
                : { state: "ok", value: "Not paused" }),
        },
        { id: "filters", title: "Filters", page: "filters", ...getFilterStatus(input.filterCount) },
        { id: "roleManagement", title: "Role management", page: "settings", ...getRoleStatus(input) },
    ];

    // nothing gets sent at all, one problem for both and not one each
    if (config.matchAlertChannelDiscordId === null && config.resultAlertChannelDiscordId === null) {
        items[0] = {
            ...items[0],
            state: "problem",
            hint: "Both alerts are off, so Greg posts nothing. Pick a channel to get started",
        };
    }

    const problems = items.filter((item) => item.state === "problem").length;

    return { summary: getSummary(problems), problems, items };
}

function getSummary(problems: number): string {
    if (problems === 0) return "Everything is set up";

    return problems === 1 ? "1 thing needs your attention" : `${problems} things need your attention`;
}

function getChannelStatus(channelId: string | null, channels: Channel[]): Status {
    if (channelId === null) return { state: "neutral", value: "Off" };

    const channel = channels.find((entry) => entry.id === channelId);

    if (!channel) {
        return { state: "problem", value: { channel: null }, hint: "The channel was deleted, pick another one" };
    }

    if (!channel.canSend) {
        return { state: "problem", value: { channel: channel.name }, hint: "Greg cant send messages in this channel" };
    }

    return { state: "ok", value: { channel: channel.name } };
}

function getFilterStatus(count: number): Status {
    if (count === 0) return { state: "neutral", value: "No filters: alerts for every match" };

    return { state: "ok", value: count === 1 ? "1 filter" : `${count} filters` };
}

function getRoleStatus({ guildId, config, settings, roles, member, gregRoleIds }: SetupInput): Status {
    if (!settings.roleManagement) return { state: "neutral", value: "Off" };

    const existing = new Set(roles.map((role) => role.id));
    // an enabled role management always has an alert role
    const missing = config.alertRoleDiscordId === null || gregRoleIds.some((id) => !existing.has(id));

    if (missing) {
        return {
            state: "problem",
            value: "Roles missing in Discord",
            hint: "Turn role management off and on again to recreate them",
        };
    }

    if (!canManageRoles(member, roles, guildId)) {
        return { state: "problem", value: "Greg cant manage roles", hint: "Give Greg the Manage Roles permission" };
    }

    if (!isAboveRoles(member, roles, gregRoleIds)) {
        return {
            state: "problem",
            value: "Greg cant manage his roles",
            hint: "Move the role of Greg above his other roles in your server settings",
        };
    }

    return { state: "ok", value: "On" };
}
