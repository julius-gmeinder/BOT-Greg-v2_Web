import type { RequestEvent } from "@sveltejs/kit";
import type { UserGuild } from "#lib/models/index.ts";
import { requireSession } from "./access.ts";
import logger from "./logger.ts";

// the counterpart to the command logs of the bot, called by every action that saved something
export function logChange(
    event: Pick<RequestEvent, "locals" | "cookies" | "url">,
    guild: UserGuild,
    tag: string,
    change: string
): void {
    const { userId, username } = requireSession(event);

    logger.info(tag, `${change} in ${guild.name} (${guild.id}) by ${username} (${userId})`, {
        category: "ConfigChanged",
        guildId: guild.id
    });
}
