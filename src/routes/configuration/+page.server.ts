import { redirect } from "@sveltejs/kit";
import { DISCORD_CLIENT_ID } from "$app/env/private";
import { requireSession } from "#lib/server/access.ts";
import { getKnownGuildIds } from "#lib/server/api/guilds.ts";
import { forgetUserGuilds, getUserGuilds } from "#lib/server/discord/guilds.ts";
import { getGuildSummary } from "#lib/server/guild-summary.ts";
import { deleteSessionCookie } from "#lib/server/session.ts";
import { buildGuildIconUrl, buildInviteUrl } from "#lib/utils/links.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async event => {
    const session = requireSession(event);
    const userGuilds = await getUserGuilds(session);

    // discord does not accept the token anymore, same as in requireAdmin
    if (userGuilds === null) {
        forgetUserGuilds(session.userId);
        deleteSessionCookie(event.cookies);
        redirect(303, `/login?returnTo=${encodeURIComponent(event.url.pathname)}`);
    }

    const admins = userGuilds.filter(guild => guild.isAdmin);
    const known = new Set(await getKnownGuildIds(admins.map(guild => guild.id)));

    const guilds = admins
        .map(({ id, name, icon }) => ({
            id,
            name,
            iconUrl: buildGuildIconUrl(id, icon),
            inviteUrl: known.has(id) ? undefined : buildInviteUrl(DISCORD_CLIENT_ID, id)
        }))
        // servers with greg first
        .sort((a, b) => Number(!known.has(a.id)) - Number(!known.has(b.id)));

    // ?all = the user wants to pick a server
    if (known.size === 1 && !event.url.searchParams.has("all")) {
        redirect(303, `/configuration/${guilds[0].id}`);
    }

    return {
        guilds: await Promise.all(
            guilds.map(async guild => ({
                ...guild,
                summary: known.has(guild.id) ? await getGuildSummary(guild.id) : undefined
            }))
        )
    };
};
