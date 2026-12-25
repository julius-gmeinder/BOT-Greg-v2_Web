export type GuildSettings = {
    alertsPaused: boolean;
    mentionOnDelays: boolean;
    mentionOnResults: boolean;
    censorResults: boolean;
    roleManagement: boolean;
};

export type FilterRole = {
    filterId: string;
    roleDiscordId: string;
};

export type GuildSettingsSet = GuildSettings & {
    // only allowed if this request enables the role management, the api answers with 409 otherwise
    alertRoleDiscordId?: string;
    filterRoles?: FilterRole[];
};

export type GuildSettingsRes = {
    newSettings: GuildSettings;
    // only filled if the role management got disabled
    roleDiscordIdsToDelete: string[];
};
