export type AlertConfig = {
    // null = alerts are off
    matchAlertsChannelDiscordId: string | null;
    resultAlertsChannelDiscordId: string | null;
    // null if the role management is disabled
    alertRoleDiscordId: string | null;
};

export type AlertConfigChange = Omit<AlertConfig, "alertRoleDiscordId">;
