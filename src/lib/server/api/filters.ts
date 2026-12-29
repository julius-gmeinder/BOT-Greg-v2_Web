import type { ApiResult, Filter, FilterProps } from "#lib/models/index.ts";
import { getFromApi, sendToApi } from "./request.ts";

export async function getFilters(guildId: string): Promise<Filter[]> {
    const filters = await getFromApi<Filter[]>("api/Filters", { guildDiscordId: guildId });

    return filters.map(({ id, nr, roleDiscordId, eventEnded, team, event, eventTier, vrsRank, hltvCoverage }) => ({
        id,
        nr,
        roleDiscordId,
        eventEnded,
        team,
        event,
        eventTier,
        vrsRank,
        hltvCoverage,
    }));
}

export function addFilter(
    guildId: string,
    filter: FilterProps,
    roleDiscordId: string | null,
): Promise<ApiResult<null>> {
    const { team, event, eventTier, vrsRank, hltvCoverage } = filter;

    return sendToApi("POST", "api/Filters", {
        body: { guildDiscordId: guildId, roleDiscordId, team, event, eventTier, vrsRank, hltvCoverage },
        messages: {
            limit: "You already have 20 filters, delete one first",
            duplicate: "You already have this filter",
        },
    });
}

// returns the roles of the deleted filters, they have to be deleted in discord
export function deleteFilters(guildId: string, filterIds: string[]): Promise<ApiResult<string[]>> {
    return sendToApi("DELETE", "api/Filters", { body: { guildDiscordId: guildId, filterIds } });
}
