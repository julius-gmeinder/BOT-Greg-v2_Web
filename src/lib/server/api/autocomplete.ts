import type { Suggestion } from "#lib/models/index.ts";
import { getFromApi } from "./request.ts";

export function getSuggestions(type: "teams" | "events", input: string): Promise<Suggestion[]> {
    return getFromApi(`api/Autocomplete/${type}`, { input });
}
