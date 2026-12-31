import { fail } from "@sveltejs/kit";
import type { AlertConfigChange } from "#lib/models/index.ts";
import { requireAdmin } from "#lib/server/access.ts";
import { getAlertConfig, setAlertConfig } from "#lib/server/api/alerts.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { logChange } from "#lib/server/change-log.ts";
import { getTextChannels } from "#lib/server/discord/channels.ts";
import { getAlertState } from "#lib/server/guild-summary.ts";
import { getMatchPreview } from "#lib/server/match-preview.ts";
import { validateAlertConfig } from "#lib/server/validators/alert-config.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async event => {
    const { guildId } = event.params;
    await requireAdmin(event, guildId);

    // not awaited, it is streamed after the rest of the page
    const preview = getMatchPreview(guildId);
    const [channels, config, settings] = await Promise.all([
        getTextChannels(guildId),
        getAlertConfig(guildId),
        getSettings(guildId)
    ]);

    return {
        preview,
        matchState: getAlertState(config.matchAlertsChannelDiscordId, settings),
        resultState: getAlertState(config.resultAlertsChannelDiscordId, settings),
        channels,
        matchChannelId: config.matchAlertsChannelDiscordId,
        resultChannelId: config.resultAlertsChannelDiscordId
    };
};

export const actions: Actions = {
    save: async event => {
        const { guildId } = event.params;
        const guild = await requireAdmin(event, guildId);

        const changes = validateAlertConfig(await event.request.formData());

        if (typeof changes === "string") {
            return fail(400, { message: changes });
        }

        const [channels, current] = await Promise.all([getTextChannels(guildId), getAlertConfig(guildId)]);
        // only what changed gets checked, a deleted channel must not block saving the other one
        const changed = (["matchAlertsChannelDiscordId", "resultAlertsChannelDiscordId"] as const)
            .filter(key => changes[key] !== current[key])
            .map(key => changes[key]);

        if (changed.some(id => id !== null && !channels.some(channel => channel.id === id))) {
            return fail(400, { message: "This channel doesnt exist on your server, please reload and try again" });
        }

        const result = await setAlertConfig(guildId, changes);

        // without a code its unclear if it was saved: the api saves first and can still fail afterwards,
        // while it looks up the next match
        if (!result.ok && (result.code !== null || !(await isSaved(guildId, changes)))) {
            return fail(400, { message: result.message });
        }

        logChange(event, guild, "alerts", "alert channels saved");

        return { ok: true };
    }
};

async function isSaved(guildId: string, changes: AlertConfigChange): Promise<boolean> {
    const saved = await getAlertConfig(guildId);

    return (
        saved.matchAlertsChannelDiscordId === changes.matchAlertsChannelDiscordId &&
        saved.resultAlertsChannelDiscordId === changes.resultAlertsChannelDiscordId
    );
}
