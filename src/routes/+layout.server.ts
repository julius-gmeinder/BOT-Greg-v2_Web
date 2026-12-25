import { DISCORD_CLIENT_ID } from "$app/env/private";

import { buildAvatarUrl, buildInviteUrl } from "#lib/utils/links.ts";

import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = ({ locals }) => {
    const { session, theme } = locals;

    // everything returned here reaches the browser, so never the whole session
    const profile = session ? { name: session.name, avatarUrl: buildAvatarUrl(session.userId, session.avatar) } : null;

    return { profile, theme, inviteUrl: buildInviteUrl(DISCORD_CLIENT_ID) };
};
