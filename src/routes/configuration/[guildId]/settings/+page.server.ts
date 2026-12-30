import { fail } from "@sveltejs/kit";
import { requireAdmin } from "#lib/server/access.ts";
import { getFilters } from "#lib/server/api/filters.ts";
import { getGregRoleIds } from "#lib/server/api/roles.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { logChange } from "#lib/server/change-log.ts";
import { resetGuild, saveSettings } from "#lib/server/role-management.ts";
import { validateSettings } from "#lib/server/validators/settings.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async event => {
    const { guildId } = event.params;
    await requireAdmin(event, guildId);

    // the counts tell the user how many roles get created or deleted
    const [settings, filters, gregRoleIds] = await Promise.all([
        getSettings(guildId),
        getFilters(guildId),
        getGregRoleIds(guildId)
    ]);

    return { settings, filterCount: filters.length, roleCount: gregRoleIds.length };
};

export const actions: Actions = {
    save: async event => {
        const { guildId } = event.params;
        const guild = await requireAdmin(event, guildId);

        const changes = validateSettings(await event.request.formData());

        if (typeof changes === "string") {
            return fail(400, { message: changes });
        }

        const result = await saveSettings(guildId, changes);

        if (!result.ok) {
            return fail(400, { message: result.message });
        }

        logChange(event, guild, "settings", "settings saved");

        return { ok: true };
    },

    reset: async event => {
        const { guildId } = event.params;
        const guild = await requireAdmin(event, guildId);

        const result = await resetGuild(guildId);

        if (!result.ok) {
            return fail(400, { message: result.message });
        }

        logChange(event, guild, "settings", "everything reset");

        return { ok: true };
    }
};
