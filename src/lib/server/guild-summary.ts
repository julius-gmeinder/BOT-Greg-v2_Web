import { getAlertConfig } from "./api/alerts.ts";
import { getFilters } from "./api/filters.ts";
import { getSettings } from "./api/settings.ts";

export type AlertState = "on" | "off" | "paused";

export type GuildSummary = {
    matchAlerts: AlertState;
    resultAlerts: AlertState;
    filterCount: number;
};

// only what the api knows. Discord would be more requests per server, the dashboard checks the channels.
// null = could not be loaded, one server must not break the list of all of them
export async function getGuildSummary(guildId: string): Promise<GuildSummary | null> {
    try {
        const [config, settings, filters] = await Promise.all([
            getAlertConfig(guildId),
            getSettings(guildId),
            getFilters(guildId),
        ]);

        const getState = (channelId: string | null): AlertState => {
            if (channelId === null) return "off";

            return settings.alertsPaused ? "paused" : "on";
        };

        return {
            matchAlerts: getState(config.matchAlertChannelDiscordId),
            resultAlerts: getState(config.resultAlertChannelDiscordId),
            filterCount: filters.length,
        };
    } catch {
        // already logged by the request
        return null;
    }
}
