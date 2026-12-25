import { getFromApi } from "./request.ts";

// the alert role first, then the filter roles
export function getGregRoleIds(guildId: string): Promise<string[]> {
    return getFromApi("api/Roles", { guildDiscordId: guildId });
}
