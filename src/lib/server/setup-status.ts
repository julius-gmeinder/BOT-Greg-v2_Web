import type { AlertConfig, Channel, Filter, GuildSettings, Member, Role } from "#lib/models/index.ts";
import { buildFilterTitle } from "#lib/utils/filter.ts";
import { canManageRoles, isAboveRoles } from "./discord/permissions.ts";

export type StatusItem = {
    id: string;
    title: string;
    // shown after the title
    channel?: string;
    hint: string;
    // the config page that changes it
    page: "alerts" | "filters" | "settings";
    // hint = worth knowing, but nothing is broken
    type: "problem" | "hint";
};

export type SetupInput = {
    guildId: string;
    config: AlertConfig;
    channels: Channel[];
    settings: GuildSettings;
    filters: Filter[];
    roles: Role[];
    member: Member;
    gregRoleIds: string[];
};

// everything the user should look at, problems first. Something that is off by choice is not part of it
export function getSetupStatus(input: SetupInput): StatusItem[] {
    return [...getAlertProblems(input), ...getRoleProblems(input), ...getFilterItems(input)];
}

function getAlertProblems({ config, channels, settings }: SetupInput): StatusItem[] {
    const { matchAlertsChannelDiscordId, resultAlertsChannelDiscordId } = config;

    // nothing gets sent at all, so this is the only thing that matters
    if (matchAlertsChannelDiscordId === null && resultAlertsChannelDiscordId === null) {
        return [
            {
                id: "alertsOff",
                title: "Both alerts are off",
                hint: "Greg posts nothing. Pick a channel to get started",
                page: "alerts",
                type: "problem"
            }
        ];
    }

    const items = [
        ...getChannelProblems("match alerts", matchAlertsChannelDiscordId, channels),
        ...getChannelProblems("result alerts", resultAlertsChannelDiscordId, channels)
    ];

    if (settings.alertsPaused) {
        items.push({
            id: "paused",
            title: "Alerts are paused",
            hint: "Greg doesnt send any alerts right now",
            page: "settings",
            type: "problem"
        });
    }

    return items;
}

function getChannelProblems(alerts: string, channelId: string | null, channels: Channel[]): StatusItem[] {
    if (channelId === null) {
        return [];
    }

    const channel = channels.find(entry => entry.id === channelId);

    if (!channel) {
        return [
            {
                id: `${alerts} channel`,
                title: `The channel for ${alerts} was deleted`,
                hint: "Pick another one",
                page: "alerts",
                type: "problem"
            }
        ];
    }

    if (channel.canSend) {
        return [];
    }

    return [
        {
            id: `${alerts} channel`,
            title: `Greg cant send ${alerts} in`,
            channel: channel.name,
            hint: "Give him access to the channel in Discord, or pick another one",
            page: "alerts",
            type: "problem"
        }
    ];
}

function getRoleProblems({ guildId, config, settings, roles, member, gregRoleIds }: SetupInput): StatusItem[] {
    if (!settings.roleManagement) {
        return [];
    }

    const build = (title: string, hint: string): StatusItem[] => [
        { id: "roles", title, hint, page: "settings", type: "problem" }
    ];
    const existing = new Set(roles.map(role => role.id));

    // an enabled role management always has an alert role
    if (config.alertRoleDiscordId === null || gregRoleIds.some(id => !existing.has(id))) {
        return build("Roles of Greg are missing in Discord", "Turn role management off and on again to recreate them");
    }

    if (!canManageRoles(member, roles, guildId)) {
        return build("Greg cant manage roles", "Give Greg the Manage Roles permission");
    }

    if (!isAboveRoles(member, roles, gregRoleIds)) {
        return build(
            "Greg cant manage his roles",
            "Move the role of Greg above his other roles in your server settings"
        );
    }

    return [];
}

function getFilterItems({ filters }: SetupInput): StatusItem[] {
    if (filters.length > 0) {
        return filters
            .filter(filter => filter.eventEnded)
            .map(filter => ({
                id: filter.id,
                title: `Filter "${buildFilterTitle(filter)}": the event is over`,
                hint: "It doesnt find any matches anymore, you can delete it",
                page: "filters",
                type: "problem"
            }));
    }

    return [
        {
            id: "noFilters",
            title: "You have no filters",
            hint: "Greg posts every match. Add a filter to get fewer alerts",
            page: "filters",
            type: "hint"
        }
    ];
}
