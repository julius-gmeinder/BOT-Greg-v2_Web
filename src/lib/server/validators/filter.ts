import type { FilterProps } from "#lib/models/index.ts";
import { tierNames } from "#lib/utils/filter.ts";

export function validateFilter(form: FormData): FilterProps | string {
    const team = readField(form, "team");
    const event = readField(form, "event");
    const eventTier = readField(form, "eventTier");
    const vrsRank = readField(form, "vrsRank");
    const hltvCoverage = readField(form, "hltvCoverage");

    if (team === null && event === null && eventTier === null && vrsRank === null && hltvCoverage === null) {
        return "Add atleast one parameter: Team, Event, Event-Tier, VRS-Rank or HLTV-Coverage";
    }

    if (team !== null && team.length > 64) {
        return "The team can not be longer than 64 characters";
    }

    if (event !== null && event.length > 128) {
        return "The event can not be longer than 128 characters";
    }

    if (eventTier !== null && !isNumberBetween(eventTier, 0, tierNames.length - 1)) {
        return "The event tier is invalid. Please select one of the suggested tiers";
    }

    if (vrsRank !== null && !isNumberBetween(vrsRank, 1, 1000)) {
        return "The VRS rank needs to be a number between 1 and 1000";
    }

    if (hltvCoverage !== null && hltvCoverage !== "true" && hltvCoverage !== "false") {
        return "The HLTV coverage is invalid";
    }

    return {
        team,
        event,
        eventTier: eventTier === null ? null : Number(eventTier),
        vrsRank: vrsRank === null ? null : Number(vrsRank),
        hltvCoverage: hltvCoverage === null ? null : hltvCoverage === "true"
    };
}

// empty = not set. The value is kept as it is, teams and events have to match exactly
function readField(form: FormData, name: string): string | null {
    const value = form.get(name);

    return typeof value === "string" && value.trim() !== "" ? value : null;
}

function isNumberBetween(value: string, min: number, max: number): boolean {
    return /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;
}
