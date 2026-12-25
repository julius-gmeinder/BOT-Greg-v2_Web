import type { FilterProps } from "#lib/models/index.ts";

// index = value of the tier in the api (0 Major - 4 C-Tier)
export const tierNames = ["Major", "S-Tier", "A-Tier", "B-Tier", "C-Tier"];

export const maxFilters = 20;

// discord limit for role names
const maxNameLength = 100;

export function getTierName(tier: number | null): string | null {
    if (tier === null) return null;

    return tierNames[tier] ?? null;
}

// every new (or reset) server starts with this filter. The api does not flag it, it is a normal filter
export function isDefaultFilter(filter: FilterProps): boolean {
    return (
        filter.hltvCoverage === true &&
        filter.team === null &&
        filter.event === null &&
        filter.eventTier === null &&
        filter.vrsRank === null
    );
}

// short name of a filter, e. g. "Vitality, S-Tier, Top 20", same as in the bot
export function buildFilterName(filter: FilterProps): string {
    const parts: string[] = [];

    if (filter.team) parts.push(filter.team);
    if (filter.event) parts.push(filter.event);
    // tier 0 is Major
    if (filter.eventTier !== null) parts.push(getTierName(filter.eventTier) ?? `Tier ${filter.eventTier}`);
    if (filter.vrsRank !== null) parts.push(`Top ${filter.vrsRank}`);
    if (filter.hltvCoverage !== null) parts.push(filter.hltvCoverage ? "HLTV covered" : "Not HLTV covered");

    return parts.length === 0 ? "All matches" : parts.join(", ");
}

export function buildFilterRoleName(filter: FilterProps): string {
    const name = `⭕ Alerts: ${buildFilterName(filter)}`;

    return name.length > maxNameLength ? `${name.slice(0, maxNameLength - 1)}…` : name;
}
