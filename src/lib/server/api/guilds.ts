import { error } from "@sveltejs/kit";
import type { ApiResult } from "#lib/models/index.ts";
import { sendToApi } from "./request.ts";

// the ids of the servers greg is in
export async function getKnownGuildIds(guildIds: string[]): Promise<string[]> {
    if (guildIds.length === 0) {
        return [];
    }

    // a post, because the ids are too long for a query string
    const result = await sendToApi<string[]>("POST", "api/Guilds/known", { body: guildIds });

    // a 404 here means the api is too old, not that greg is missing
    if (!result.ok) {
        error(502, "Greg isnt reachable right now, please try again in a moment");
    }

    return result.data;
}

// returns the roles greg had, they have to be deleted in discord
export function resetGuild(guildId: string): Promise<ApiResult<string[]>> {
    return sendToApi("PUT", "api/Guilds/reset", { query: { guildDiscordId: guildId } });
}
