import { fail } from "@sveltejs/kit";
import type { ActionResult, Role } from "#lib/models/index.ts";
import { requireAdmin } from "#lib/server/access.ts";
import { getRoleLinksTree } from "#lib/server/api/role-links.ts";
import { getSettings } from "#lib/server/api/settings.ts";
import { logChange } from "#lib/server/change-log.ts";
import { getRoles } from "#lib/server/discord/roles.ts";
import { getLinkableRoles, linkRoles, unlinkRoles } from "#lib/server/role-management.ts";
import { validateRoleLink } from "#lib/server/validators/role-link.ts";
import type { Actions, PageServerLoad, RequestEvent } from "./$types";

export const load: PageServerLoad = async event => {
    await requireAdmin(event, event.params.guildId);
    const { guildId } = event.params;

    if (!(await getSettings(guildId)).roleManagement) {
        return { guildId, roleManagement: false as const };
    }

    const [tree, roles] = await Promise.all([getRoleLinksTree(guildId), getRoles(guildId)]);

    // the api can list a role twice, the alert role stays first
    const links = new Map<string, Set<string>>();

    for (const item of tree) {
        const linked = links.get(item.botRoleDiscordId) ?? new Set<string>();
        item.linkedRoleDiscordIds.forEach(id => linked.add(id));
        links.set(item.botRoleDiscordId, linked);
    }

    const rolesById = new Map(roles.map(role => [role.id, role]));

    return {
        guildId,
        roleManagement: true as const,
        cards: [...links].map(([id, linked]) => ({
            role: toView(id, rolesById.get(id)),
            links: [...linked].map(linkedId => toView(linkedId, rolesById.get(linkedId)))
        })),
        linkable: getLinkableRoles(roles, [...links.keys()], guildId).map(({ id, name }) => ({ id, name }))
    };
};

export const actions: Actions = {
    link: event => change(event, linkRoles, "role link added"),
    unlink: event => change(event, unlinkRoles, "role link deleted")
};

async function change(
    event: RequestEvent,
    apply: (guildId: string, botRoleId: string, linkedRoleId: string) => Promise<ActionResult>,
    message: string
) {
    const guild = await requireAdmin(event, event.params.guildId);

    const input = validateRoleLink(await event.request.formData());

    if (typeof input === "string") {
        return fail(400, { message: input });
    }

    const result = await apply(event.params.guildId, input.botRoleId, input.linkedRoleId);

    if (!result.ok) {
        return fail(400, { message: result.message });
    }

    logChange(event, guild, "roles", message);

    return { ok: true };
}

function toView(id: string, role: Role | undefined) {
    return { id, name: role?.name ?? "deleted role", color: role?.color ?? 0, missing: role === undefined };
}
