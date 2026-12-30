// Everything that needs discord and the api together. The api never talks to discord, so roles are
// created before and deleted after the api is called. The order of the calls matters, same as in the bot
import { isHttpError, isRedirect } from "@sveltejs/kit";
import type { ActionResult, ApiResult, FilterProps, FilterRole, GuildSettings, Role } from "#lib/models/index.ts";
import { addFilter as addFilterInApi, deleteFilters, getFilters } from "#lib/server/api/filters.ts";
import { resetGuild as resetGuildInApi } from "#lib/server/api/guilds.ts";
import { addRoleLink, deleteRoleLink, getRoleLinksTree } from "#lib/server/api/role-links.ts";
import { getGregRoleIds } from "#lib/server/api/roles.ts";
import { getSettings, setSettings } from "#lib/server/api/settings.ts";
import { getGregMember } from "#lib/server/discord/guilds.ts";
import { canManageRoles, isAboveRoles } from "#lib/server/discord/permissions.ts";
import { createRole, deleteRoles, getRoles } from "#lib/server/discord/roles.ts";
import logger from "#lib/server/logger.ts";
import { buildFilterRoleName, maxFilters } from "#lib/utils/filter.ts";
import { maxRoleLinks } from "#lib/utils/role-link.ts";

const alertRoleName = "🔴 Alerts";
const maxRolesPerGuild = 250; // discord limit

const messages = {
    generic: "Something went wrong, please try again",
    manageRoles: "Greg doesnt have the Manage Roles permission on this server",
    higherRole: "Make sure that one of Gregs roles is above all of the alerts roles",
    unclear: "Greg didnt answer, so your change may or may not be saved. Please reload the page and check",
    roleManagementDisabled: "Role management is disabled on this server. You can enable it in the settings",
    roleManagementChanged: "The role management setting of this server has just been changed. Please try again"
};

const success: ActionResult = { ok: true };

function fail(message: string): ActionResult {
    return { ok: false, message };
}

export function saveSettings(guildId: string, changes: Partial<GuildSettings>): Promise<ActionResult> {
    return run(guildId, async () => {
        // the api always overwrites all settings, so unchanged ones have to be the current ones
        const current = await getSettings(guildId);
        const wanted = { ...current, ...changes };

        if (Object.entries(wanted).every(([key, value]) => current[key as keyof GuildSettings] === value)) {
            return success;
        }

        if (wanted.roleManagement && !current.roleManagement) {
            return enableRoleManagement(guildId, changes);
        }

        if (!wanted.roleManagement && current.roleManagement) {
            return disableRoleManagement(guildId, wanted);
        }

        return saveWithoutRoles(guildId, wanted);
    });
}

export function resetGuild(guildId: string): Promise<ActionResult> {
    return run(guildId, async () => {
        // empty while the role management is disabled, then no permissions are needed
        const roleIds = await getGregRoleIds(guildId);
        const problem = await checkRoleDeletion(guildId, roleIds);

        if (problem) {
            return fail(problem);
        }

        const res = await resetGuildInApi(guildId);

        if (res.ok) {
            await deleteRoles(guildId, res.data);

            return success;
        }

        if (res.code !== null || roleIds.length === 0) {
            return fail(res.message);
        }

        return resolveUnclearDeletion(guildId, roleIds, res.message, async () => {
            const remaining = await getGregRoleIds(guildId);

            return !roleIds.some(id => remaining.includes(id));
        });
    });
}

export function addFilter(guildId: string, filter: FilterProps): Promise<ActionResult> {
    return run(guildId, async () => {
        // a filter only gets a role while the role management is enabled
        if (!(await getSettings(guildId)).roleManagement) {
            const res = await addFilterInApi(guildId, filter, null);

            return res.ok ? success : fail(getFilterMessage(res));
        }

        const { member, roles } = await getMemberAndRoles(guildId);

        if (!canManageRoles(member, roles, guildId)) {
            return fail(messages.manageRoles);
        }

        if (roles.length + 1 > maxRolesPerGuild) {
            return fail(
                `This server has reached discords limit of ${maxRolesPerGuild} roles. Please delete some roles first`
            );
        }

        let roleId: string;

        try {
            roleId = await createRole(guildId, buildFilterRoleName(filter));
        } catch (err) {
            if (isRedirect(err)) {
                throw err;
            }

            logger.error("roles", `unable to create a filter role on ${guildId}`, err, {
                category: "RoleFailed",
                guildId
            });

            return fail("The role of the filter could not be created. Please check Gregs permissions and try again");
        }

        const res = await addFilterInApi(guildId, filter, roleId);

        if (res.ok) {
            return success;
        }

        // the api refused, so the role is not needed
        if (res.code !== null) {
            await deleteRoles(guildId, [roleId]);

            return fail(getFilterMessage(res));
        }

        return resolveUnclearCreation(guildId, [roleId], res.message, async () => {
            const filters = await getFilters(guildId);

            return filters.some(x => x.roleDiscordId === roleId);
        });
    });
}

export function deleteFilter(guildId: string, filterId: string): Promise<ActionResult> {
    return run(guildId, async () => {
        const filter = (await getFilters(guildId)).find(x => x.id === filterId);

        if (!filter) {
            return fail("This filter doesnt exist anymore. Reload the page to see your filters");
        }

        const roleIds = filter.roleDiscordId === null ? [] : [filter.roleDiscordId];
        const problem = await checkRoleDeletion(guildId, roleIds);

        if (problem) {
            return fail(problem);
        }

        const res = await deleteFilters(guildId, [filterId]);

        if (res.ok) {
            await deleteRoles(guildId, res.data);

            return success;
        }

        if (res.code !== null || roleIds.length === 0) {
            return fail(res.message);
        }

        return resolveUnclearDeletion(guildId, roleIds, res.message, async () => {
            const filters = await getFilters(guildId);

            return !filters.some(x => x.id === filterId);
        });
    });
}

export function linkRoles(guildId: string, botRoleId: string, linkedRoleId: string): Promise<ActionResult> {
    return run(guildId, async () => {
        const [gregRoleIds, roles] = await Promise.all([getGregRoleIds(guildId), getRoles(guildId)]);

        // without role management greg has no roles that could be linked
        if (gregRoleIds.length === 0) {
            return fail(messages.roleManagementDisabled);
        }

        // the ids come from a form, so both have to be checked against this server
        if (!gregRoleIds.includes(botRoleId) || !roles.some(role => role.id === botRoleId)) {
            return fail("This is not one of Gregs roles on this server. Reload the page and try again");
        }

        if (!getLinkableRoles(roles, gregRoleIds, guildId).some(role => role.id === linkedRoleId)) {
            return fail("This role can not be linked. Reload the page and try again");
        }

        const res = await addRoleLink(guildId, botRoleId, linkedRoleId);

        if (res.ok) {
            return success;
        }

        if (res.code === "roleManagement") {
            return fail(messages.roleManagementDisabled);
        }

        if (res.code === "limit") {
            return fail(`You have reached the maximum amount of links (${maxRoleLinks}) for this server`);
        }

        if (res.code === "duplicate") {
            return fail("These two roles are already linked");
        }

        return fail(res.message);
    });
}

export function unlinkRoles(guildId: string, botRoleId: string, linkedRoleId: string): Promise<ActionResult> {
    return run(guildId, async () => {
        // the api does not check the server of a link, so this has to happen here
        const tree = await getRoleLinksTree(guildId);
        const isLinked = tree.some(
            item => item.botRoleDiscordId === botRoleId && item.linkedRoleDiscordIds.includes(linkedRoleId)
        );

        if (!isLinked) {
            return fail("These two roles are not linked. Reload the page and try again");
        }

        const res = await deleteRoleLink(botRoleId, linkedRoleId);

        return res.ok ? success : fail(res.message);
    });
}

// roles of the server that can be linked to gregs roles, like in the bot
export function getLinkableRoles(roles: Role[], gregRoleIds: string[], guildId: string): Role[] {
    // the @everyone role has the id of the server
    return roles.filter(role => !gregRoleIds.includes(role.id) && role.id !== guildId && !role.isBooster);
}

// reading from discord or the api throws http errors, the callers only want a result
async function run(guildId: string, action: () => Promise<ActionResult>): Promise<ActionResult> {
    try {
        return await action();
    } catch (err) {
        if (isRedirect(err)) {
            throw err;
        }

        if (isHttpError(err)) {
            return fail(err.body.message);
        }

        logger.error("roles", `unexpected error on ${guildId}`, err, { guildId });

        return fail(messages.generic);
    }
}

async function getMemberAndRoles(guildId: string) {
    const [member, roles] = await Promise.all([getGregMember(guildId), getRoles(guildId)]);

    return { member, roles };
}

// returns the reason why greg can not delete these roles
async function checkRoleDeletion(guildId: string, roleIds: string[]): Promise<string | null> {
    if (roleIds.length === 0) {
        return null;
    }

    const { member, roles } = await getMemberAndRoles(guildId);

    if (!canManageRoles(member, roles, guildId)) {
        return messages.manageRoles;
    }

    if (!isAboveRoles(member, roles, roleIds)) {
        return messages.higherRole;
    }

    return null;
}

// changes that neither create nor delete roles, so no role ids are sent (the api answers with 409 otherwise)
async function saveWithoutRoles(guildId: string, settings: GuildSettings): Promise<ActionResult> {
    const res = await setSettings(guildId, settings);

    return res.ok ? success : fail(res.message);
}

async function enableRoleManagement(guildId: string, changes: Partial<GuildSettings>): Promise<ActionResult> {
    // every filter needs its own role, plus the alert role
    const filters = await getFilters(guildId);
    const { member, roles } = await getMemberAndRoles(guildId);

    if (!canManageRoles(member, roles, guildId)) {
        return fail(messages.manageRoles);
    }

    if (roles.length + filters.length + 1 > maxRolesPerGuild) {
        return fail(
            `Greg needs to create ${filters.length + 1} roles, but this server would exceed discords limit of ` +
                `${maxRolesPerGuild} roles. Please delete some roles or filters first`
        );
    }

    const createdIds: string[] = [];
    const filterRoles: FilterRole[] = [];

    try {
        // one after the other because of the rate limits of discord
        createdIds.push(await createRole(guildId, alertRoleName));

        for (const filter of filters) {
            const roleDiscordId = await createRole(guildId, buildFilterRoleName(filter));
            createdIds.push(roleDiscordId);
            filterRoles.push({ filterId: filter.id, roleDiscordId });
        }
    } catch (err) {
        await deleteRoles(guildId, createdIds);

        if (isRedirect(err)) {
            throw err;
        }

        logger.error("roles", `unable to create the roles of the role management on ${guildId}`, err, {
            category: "RoleFailed",
            guildId
        });

        return fail("The roles could not be created. Please check Gregs permissions and try again");
    }

    let current: GuildSettings;

    try {
        // creating the roles takes a while, the settings may have changed in the meantime
        current = await getSettings(guildId);
    } catch (err) {
        await deleteRoles(guildId, createdIds);
        throw err;
    }

    const wanted = { ...current, ...changes };

    if (current.roleManagement) {
        await deleteRoles(guildId, createdIds);

        return saveWithoutRoles(guildId, wanted);
    }

    const [alertRoleDiscordId] = createdIds;
    const res = await setSettings(guildId, { ...wanted, alertRoleDiscordId, filterRoles });

    if (res.ok) {
        return success;
    }

    if (res.code !== null) {
        // nothing was saved, so the created roles are not needed
        await deleteRoles(guildId, createdIds);

        if (res.code === "roleManagement") {
            return fail(
                "The role management has been enabled by someone else in the meantime. Your settings have not been updated, please try again"
            );
        }

        if (res.code === "filterRoles") {
            return fail(
                "Your filters have been changed while the roles were created. Your settings have not been updated, please try again"
            );
        }

        return fail(res.message);
    }

    return resolveUnclearCreation(guildId, createdIds, res.message, async () => {
        if (!(await getSettings(guildId)).roleManagement) {
            return false;
        }

        // enabled, but maybe by someone else with their own roles
        return (await getGregRoleIds(guildId)).includes(alertRoleDiscordId);
    });
}

async function disableRoleManagement(guildId: string, settings: GuildSettings): Promise<ActionResult> {
    const roleIds = await getGregRoleIds(guildId);
    const problem = await checkRoleDeletion(guildId, roleIds);

    if (problem) {
        return fail(problem);
    }

    const res = await setSettings(guildId, settings);

    if (res.ok) {
        // the api removed the roles and their links, they have to be deleted in discord
        await deleteRoles(guildId, res.data.roleDiscordIdsToDelete);

        return success;
    }

    if (res.code !== null) {
        return fail(res.message);
    }

    return resolveUnclearDeletion(guildId, roleIds, res.message, async () => {
        return !(await getSettings(guildId)).roleManagement;
    });
}

// A request that timed out or lost the connection (code null) may still have been applied by the api.
// So new roles are only deleted if a fresh read shows that it was not applied, deleting them blindly
// would leave the api with roles that do not exist. If the read fails too, the roles are kept
async function resolveUnclearCreation(
    guildId: string,
    roleIds: string[],
    message: string,
    wasApplied: () => Promise<boolean>
): Promise<ActionResult> {
    const applied = await checkApplied(guildId, roleIds, wasApplied);

    if (applied === null) {
        return fail(messages.unclear);
    }

    if (applied) {
        return success;
    }

    await deleteRoles(guildId, roleIds);

    return fail(message);
}

// the other way round: old roles are only deleted if the api shows that it removed them
async function resolveUnclearDeletion(
    guildId: string,
    roleIds: string[],
    message: string,
    wasApplied: () => Promise<boolean>
): Promise<ActionResult> {
    const applied = await checkApplied(guildId, roleIds, wasApplied);

    if (applied === null) {
        return fail(messages.unclear);
    }

    if (!applied) {
        return fail(message);
    }

    await deleteRoles(guildId, roleIds);

    return success;
}

// null = unknown
async function checkApplied(
    guildId: string,
    roleIds: string[],
    wasApplied: () => Promise<boolean>
): Promise<boolean | null> {
    try {
        return await wasApplied();
    } catch (err) {
        if (isRedirect(err)) {
            throw err;
        }

        logger.error(
            "roles",
            `unclear if the change on ${guildId} was saved, keeping the roles ${roleIds.join(", ")}`,
            err,
            { category: "RoleFailed", guildId }
        );

        return null;
    }
}

// why the api did not add a filter, in the words of the bot
function getFilterMessage(res: Extract<ApiResult<unknown>, { ok: false }>): string {
    if (res.code === "limit") {
        return `You have reached the maximum amount of filters (${maxFilters}) for this server`;
    }

    if (res.code === "duplicate") {
        return "This filter already exists";
    }

    if (res.code === "roleManagement" || res.code === "roleRequired") {
        return messages.roleManagementChanged;
    }

    return res.message;
}
