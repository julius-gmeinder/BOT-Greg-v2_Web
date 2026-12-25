import type { ApiResult, RoleLinksTreeItem } from "#lib/models/index.ts";
import { getFromApi, sendToApi } from "./request.ts";

export function getRoleLinksTree(guildId: string): Promise<RoleLinksTreeItem[]> {
    return getFromApi("api/RoleLinks/tree", { guildDiscordId: guildId });
}

export function addRoleLink(guildId: string, botRoleId: string, linkedRoleId: string): Promise<ApiResult<null>> {
    return sendToApi("POST", "api/RoleLinks", {
        body: { guildDiscordId: guildId, botRoleDiscordId: botRoleId, linkedRoleDiscordId: linkedRoleId },
        messages: {
            limit: "You already have 20 role links, remove one first",
            duplicate: "These roles are already linked",
            // also the answer if the role of greg is not known anymore
            notFound: "This role changed in the meantime, please reload and try again",
        },
    });
}

// the api does not check the server, the caller has to make sure the link belongs to it
export function deleteRoleLink(botRoleId: string, linkedRoleId: string): Promise<ApiResult<null>> {
    return sendToApi("DELETE", "api/RoleLinks", {
        body: { botRoleDiscordId: botRoleId, linkedRoleDiscordId: linkedRoleId },
        messages: { notFound: "This link is already gone, please reload" },
    });
}
