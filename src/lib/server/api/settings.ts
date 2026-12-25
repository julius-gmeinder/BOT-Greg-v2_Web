import type { ApiResult, GuildSettings, GuildSettingsRes, GuildSettingsSet } from "#lib/models/index.ts";
import { getFromApi, sendToApi } from "./request.ts";

export function getSettings(guildId: string): Promise<GuildSettings> {
    return getFromApi("api/Settings", { guildDiscordId: guildId });
}

// overwrites all settings, so always send the current ones plus the changes
export function setSettings(guildId: string, settings: GuildSettingsSet): Promise<ApiResult<GuildSettingsRes>> {
    return sendToApi("POST", "api/Settings", { query: { guildDiscordId: guildId }, body: settings });
}
