import { redirect } from "@sveltejs/kit";

import { forgetUserGuilds } from "#lib/server/discord/guilds.ts";
import { revokeToken } from "#lib/server/discord/oauth.ts";
import { deleteSessionCookie } from "#lib/server/session.ts";

import type { RequestHandler } from "./$types";

// POST only, a link or image on another page must not log anyone out
export const POST: RequestHandler = async ({ cookies, locals }) => {
    const session = locals.session;

    deleteSessionCookie(cookies);
    locals.session = null;

    if (session) {
        forgetUserGuilds(session.userId);
        await revokeToken(session.accessToken);
    }

    redirect(303, "/");
};
