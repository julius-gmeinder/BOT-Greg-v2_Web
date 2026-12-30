import { fail } from "@sveltejs/kit";
import type { FilterProps } from "#lib/models/index.ts";
import { requireAdmin } from "#lib/server/access.ts";
import { getSuggestions } from "#lib/server/api/autocomplete.ts";
import { getFilters } from "#lib/server/api/filters.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { logChange } from "#lib/server/change-log.ts";
import { getRoles } from "#lib/server/discord/roles.ts";
import { addFilter, deleteFilter } from "#lib/server/role-management.ts";
import { validateFilter } from "#lib/server/validators/filter.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async event => {
    const { guildId } = event.params;
    await requireAdmin(event, guildId);

    const [settings, filters, roles] = await Promise.all([
        getSettings(guildId),
        getFilters(guildId),
        getRoles(guildId)
    ]);

    return {
        filters: filters.map(filter => {
            const role = roles.find(entry => entry.id === filter.roleDiscordId);

            // null = the filter has no role, "missing" = it got deleted in discord
            return {
                ...filter,
                role:
                    !settings.roleManagement || filter.roleDiscordId === null
                        ? null
                        : role
                          ? { name: role.name, color: role.color }
                          : ("missing" as const)
            };
        })
    };
};

export const actions: Actions = {
    add: async event => {
        const { guildId } = event.params;
        const guild = await requireAdmin(event, guildId);

        const filter = validateFilter(await event.request.formData());

        if (typeof filter === "string") {
            return fail(400, { message: filter });
        }

        const unknown = await findUnknownName(filter);

        if (unknown) {
            return fail(400, { message: unknown });
        }

        const result = await addFilter(guildId, filter);

        if (!result.ok) {
            return fail(400, { message: result.message });
        }

        logChange(event, guild, "filters", "filter added");

        return { ok: true };
    },

    delete: async event => {
        const { guildId } = event.params;
        const guild = await requireAdmin(event, guildId);

        const filterId = (await event.request.formData()).get("filterId");

        if (typeof filterId !== "string" || filterId === "") {
            return fail(400, { message: "Please reload the page and try again" });
        }

        const result = await deleteFilter(guildId, filterId);

        if (!result.ok) {
            return fail(400, { message: result.message });
        }

        logChange(event, guild, "filters", "filter deleted");

        return { ok: true };
    }
};

// a filter only matches the exact name, so it has to be one that the search knows
async function findUnknownName({ team, event }: FilterProps): Promise<string | null> {
    const [teamExists, eventExists] = await Promise.all([exists("teams", team), exists("events", event)]);

    if (!teamExists) {
        return "Greg doesnt know this team. Please pick one from the list";
    }

    if (!eventExists) {
        return "Greg doesnt know this event. Please pick one from the list";
    }

    return null;
}

async function exists(type: "teams" | "events", value: string | null): Promise<boolean> {
    if (value === null) {
        return true;
    }

    return (await getSuggestions(type, value)).some(suggestion => suggestion.value === value);
}
