import { requireAdmin } from "#lib/server/access.ts";
import { getAlertConfig } from "#lib/server/api/alerts.ts";
import { getFilters } from "#lib/server/api/filters.ts";
import { getRoleLinksTree } from "#lib/server/api/role-links.ts";
import { getGregRoleIds } from "#lib/server/api/roles.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { getTextChannels } from "#lib/server/discord/channels.ts";
import { getGregMember } from "#lib/server/discord/guilds.ts";
import { getRoles } from "#lib/server/discord/roles.ts";
import { getAlertState } from "#lib/server/guild-summary.ts";
import { getMatchPreview } from "#lib/server/match-preview.ts";
import { getSetupStatus } from "#lib/server/setup-status.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
    const { guildId } = event.params;
    await requireAdmin(event, guildId);

    // not awaited, it is streamed after the rest of the page
    const preview = getMatchPreview(guildId);
    const [config, channels, settings, filters, roles, member, gregRoleIds, roleLinks] = await Promise.all([
        getAlertConfig(guildId),
        getTextChannels(guildId),
        getSettings(guildId),
        getFilters(guildId),
        getRoles(guildId),
        getGregMember(guildId),
        getGregRoleIds(guildId),
        getRoleLinksTree(guildId),
    ]);

    const getAlert = (channelId: string | null) => ({
        state: getAlertState(channelId, settings),
        channel: channels.find((entry) => entry.id === channelId)?.name ?? null,
    });

    // the api can list a role twice
    const links = new Set(
        roleLinks.flatMap((item) => item.linkedRoleDiscordIds.map((id) => `${item.botRoleDiscordId} ${id}`)),
    );

    return {
        preview,
        status: getSetupStatus({
            guildId,
            config,
            channels,
            settings,
            filters,
            roles,
            member,
            gregRoleIds,
        }),
        matchAlerts: getAlert(config.matchAlertChannelDiscordId),
        resultAlerts: getAlert(config.resultAlertChannelDiscordId),
        filterCount: filters.length,
        roleLinkCount: links.size,
        roleManagement: settings.roleManagement,
    };
};
