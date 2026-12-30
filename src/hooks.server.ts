import type { Handle, HandleServerError } from "@sveltejs/kit/hooks";
import type { Theme } from "#lib/models/index.ts";
import logger from "#lib/server/logger.ts";
import { decryptSession, deleteSessionCookie, SESSION_COOKIE } from "#lib/server/session.ts";

export const handle: Handle = async ({ event, resolve }) => {
    const value = event.cookies.get(SESSION_COOKIE);
    const session = value ? decryptSession(value) : null;

    // expired or made with another secret, no reason to get it again with every request
    if (value !== undefined && !session) {
        deleteSessionCookie(event.cookies);
    }

    const theme = readTheme(event.cookies.get("theme"));

    event.locals.session = session;
    event.locals.theme = theme;

    const response = await resolve(event, {
        transformPageChunk: ({ html }) => html.replace('data-theme="%theme%"', `data-theme="${theme}"`)
    });

    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

    // pages and their data contain the profile, no proxy may keep them
    const isPage = event.isDataRequest || response.headers.get("content-type")?.startsWith("text/html");

    if (session && isPage && !response.headers.has("Cache-Control")) {
        response.headers.set("Cache-Control", "private, no-store");
    }

    return response;
};

// also gets the errors of error() and the 404s of sveltekit, those already have a message for the user
export const handleError: HandleServerError = ({ kind, error, event }) => {
    if (kind !== "unknown") {
        return;
    }

    // route id instead of the url, the url can contain a login code
    logger.error("server", `${event.request.method} ${event.route.id ?? "unknown route"} failed`, error, {
        category: "RequestFailed"
    });

    return { message: "Something went wrong, please try again in a moment" };
};

function readTheme(value: string | undefined): Theme {
    return value === "light" || value === "dark" ? value : "system";
}
