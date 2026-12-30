import type { Role } from "#lib/models/index.ts";
import logger from "#lib/server/logger.ts";
import { botRequest, pathId, readGuildData } from "./request.ts";

const roleColor = 0xfbac18;

type ApiRole = {
    id: string;
    name: string;
    color: number;
    position: number;
    permissions: string;
    tags?: Record<string, unknown>;
};

export async function getRoles(guildId: string): Promise<Role[]> {
    const roles = await readGuildData<ApiRole[]>(`/guilds/${pathId(guildId)}/roles`);

    return (
        roles
            .map(role => ({
                id: role.id,
                name: role.name,
                color: role.color,
                position: role.position,
                permissions: role.permissions,
                // the value of the tag is null, only the key tells it
                isBooster: role.tags !== undefined && "premium_subscriber" in role.tags
            }))
            // discord puts the older role higher if the positions are equal
            .sort((a, b) => b.position - a.position || Number(BigInt(a.id) - BigInt(b.id)))
    );
}

export async function createRole(guildId: string, name: string): Promise<string> {
    const res = await botRequest("POST", `/guilds/${pathId(guildId)}/roles`, {
        name,
        color: roleColor,
        permissions: "0"
    });

    if (!res.ok) {
        throw new Error(`creating a role in ${guildId} answered ${res.status}`);
    }

    const role = (await res.json()) as { id: string };

    return role.id;
}

// one after the other, all at once would run into the rate limit
export async function deleteRoles(guildId: string, roleIds: string[]): Promise<void> {
    for (const roleId of roleIds) {
        try {
            const res = await botRequest("DELETE", `/guilds/${pathId(guildId)}/roles/${pathId(roleId)}`);

            // 404 = already deleted
            if (!res.ok && res.status !== 404) {
                logger.warn("discord", `deleting role ${roleId} in ${guildId} answered ${res.status}`, {
                    category: "RoleFailed",
                    guildId
                });
            }
        } catch (err) {
            logger.error("discord", `unable to delete role ${roleId} in ${guildId}`, err, {
                category: "RoleFailed",
                guildId
            });
        }
    }
}
