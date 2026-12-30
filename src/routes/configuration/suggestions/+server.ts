import { getSuggestions } from "#lib/server/api/autocomplete.ts";
import type { RequestHandler } from "./$types";

const maxQueryLength = 128;

// team and event search of the filter form. No redirect to the login, this is called by fetch
export const GET: RequestHandler = async ({ locals, url }) => {
    if (!locals.session) {
        return Response.json({ message: "Please log in again" }, { status: 401 });
    }

    const type = url.searchParams.get("type");
    const query = url.searchParams.get("q") ?? "";

    if ((type !== "teams" && type !== "events") || query.length > maxQueryLength) {
        return Response.json({ message: "Invalid search" }, { status: 400 });
    }

    return Response.json(await getSuggestions(type, query), {
        headers: { "Cache-Control": "private, max-age=60" }
    });
};
