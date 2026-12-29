import type { MatchPreview, PreviewMatch, ScheduleMatch } from "#lib/models/index.ts";
import { getMatches } from "./api/schedule.ts";

const dayMs = 24 * 60 * 60 * 1000;

// null = could not be loaded. Never rejects, the pages stream it after everything else
export async function getMatchPreview(guildId: string): Promise<MatchPreview | null> {
    try {
        return buildMatchPreview(await getMatches(guildId), Date.now());
    } catch {
        // already logged by the request
        return null;
    }
}

export function buildMatchPreview(matches: ScheduleMatch[], now: number): MatchPreview {
    const known = matches
        .flatMap(({ teamX, teamY, ...match }) => (teamX === null || teamY === null ? [] : [{ teamX, teamY, ...match }]))
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));

    // the api caches the list, so a match can have started since then without being live yet
    const upcoming = known.filter(({ isLive, startsAt }) => {
        const start = Date.parse(startsAt);
        return !isLive && start > now && start <= now + dayMs;
    });

    return {
        next: toPreview(upcoming[0]),
        // the one that started first most likely ends first
        live: toPreview(known.find((match) => match.isLive)),
        count: upcoming.length,
    };
}

function toPreview(match: PreviewMatch | undefined): PreviewMatch | null {
    return match ? { teamX: match.teamX, teamY: match.teamY, event: match.event, startsAt: match.startsAt } : null;
}
