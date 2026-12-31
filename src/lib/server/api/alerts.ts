import type { AlertConfig, AlertConfigChange, ApiResult } from "#lib/models/index.ts";
import { getFromApi, sendToApi } from "./request.ts";

export function getAlertConfig(guildId: string): Promise<AlertConfig> {
    return getFromApi("api/Alerts/config", { guildDiscordId: guildId });
}

export function setAlertConfig(guildId: string, config: AlertConfigChange): Promise<ApiResult<unknown>> {
    // picked one by one, the alert role must never be sent from here
    const { matchAlertsChannelDiscordId, resultAlertsChannelDiscordId } = config;

    return sendToApi("POST", "api/Alerts/config", {
        query: { guildDiscordId: guildId },
        body: { matchAlertsChannelDiscordId, resultAlertsChannelDiscordId }
    });
}
