import { error } from "@sveltejs/kit";
import { requireAdmin, requireSession } from "#lib/server/access.ts";
import { getKnownGuildIds } from "#lib/server/api/guilds.ts";
import { getUserGuilds } from "#lib/server/discord/guilds.ts";
import { buildGuildIconUrl } from "#lib/utils/links.ts";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async event => {
    const guild = await requireAdmin(event, event.params.guildId);

    // cached, requireAdmin just loaded them
    const guilds = (await getUserGuilds(requireSession(event))) ?? [guild];
    const admins = guilds.filter(entry => entry.isAdmin);
    const known = new Set(await getKnownGuildIds(admins.map(entry => entry.id)));

    if (!known.has(guild.id)) {
        error(404, "Greg isnt on this server", { code: "gregMissing" });
    }

    const toView = ({ id, name, icon }: typeof guild) => ({ id, name, iconUrl: buildGuildIconUrl(id, icon) });

    return { guild: toView(guild), guilds: admins.filter(entry => known.has(entry.id)).map(toView) };
};
