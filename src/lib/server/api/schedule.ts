import type { ScheduleMatch } from "#lib/models/index.ts";
import { getFromApi } from "./request.ts";

type ApiMatch = {
    eventName: string;
    dateTime: string;
    isLive: boolean;
    teamX: { name: string } | null;
    teamY: { name: string } | null;
};

// live and upcoming matches that pass the filters of the server. The api only knows the next 25 hours
export async function getMatches(guildId: string): Promise<ScheduleMatch[]> {
    const matches = await getFromApi<ApiMatch[]>("api/Schedule/matches", { guildDiscordId: guildId });

    return matches.map(({ eventName, dateTime, isLive, teamX, teamY }) => ({
        teamX: teamX?.name ?? null,
        teamY: teamY?.name ?? null,
        event: eventName,
        startsAt: toUtc(dateTime),
        isLive,
    }));
}

// the api sends utc without an offset, javascript would read that as local time
function toUtc(dateTime: string): string {
    return /(Z|[+-]\d{2}:?\d{2})$/i.test(dateTime) ? dateTime : `${dateTime}Z`;
}
