import { error, redirect, type RequestEvent } from "@sveltejs/kit";
import type { Session, UserGuild } from "#lib/models/index.ts";
import { forgetUserGuilds, getUserGuilds } from "./discord/guilds.ts";
import { deleteSessionCookie } from "./session.ts";

type AccessEvent = Pick<RequestEvent, "locals" | "cookies" | "url">;

export function requireSession(event: AccessEvent): Session {
    return event.locals.session ?? redirectToLogin(event);
}

// has to run in every load and every action, the guild id is user input
export async function requireAdmin(event: AccessEvent, guildId: string): Promise<UserGuild> {
    const session = requireSession(event);
    const guilds = await getUserGuilds(session);

    if (guilds === null) {
        forgetUserGuilds(session.userId);
        redirectToLogin(event);
    }

    const guild = guilds.find(entry => entry.id === guildId);

    if (!guild?.isAdmin) {
        error(403, "You need to be an admin of this server");
    }

    return guild;
}

function redirectToLogin(event: AccessEvent): never {
    deleteSessionCookie(event.cookies);
    redirect(303, `/login?returnTo=${encodeURIComponent(event.url.pathname)}`);
}
