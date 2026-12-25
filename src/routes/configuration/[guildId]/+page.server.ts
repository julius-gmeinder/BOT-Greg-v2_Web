import { getAlertConfig } from "#lib/server/api/alerts.ts";
import { getFilters } from "#lib/server/api/filters.ts";
import { getGregRoleIds } from "#lib/server/api/roles.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { requireAdmin } from "#lib/server/access.ts";
import { getTextChannels } from "#lib/server/discord/channels.ts";
import { getGregMember } from "#lib/server/discord/guilds.ts";
import { getRoles } from "#lib/server/discord/roles.ts";
import { getSetupStatus } from "#lib/server/setup-status.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
    const { guildId } = event.params;
    await requireAdmin(event, guildId);

    const [config, channels, settings, filters, roles, member, gregRoleIds] = await Promise.all([
        getAlertConfig(guildId),
        getTextChannels(guildId),
        getSettings(guildId),
        getFilters(guildId),
        getRoles(guildId),
        getGregMember(guildId),
        getGregRoleIds(guildId),
    ]);

    return {
        status: getSetupStatus({
            guildId,
            config,
            channels,
            settings,
            filterCount: filters.length,
            roles,
            member,
            gregRoleIds,
        }),
    };
};
