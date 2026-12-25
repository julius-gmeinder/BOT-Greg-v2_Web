import type { Member, Role } from "#lib/models/index.ts";

// the permission numbers of discord are too big for number
const administrator = 1n << 3n;
const viewChannel = 1n << 10n;
const sendMessages = 1n << 11n;
const manageRoles = 1n << 28n;

const roleOverwrite = 0;
const memberOverwrite = 1;

type Overwrite = { id: string; type: number; allow: string; deny: string };

export type ChannelPermissions = { permission_overwrites: Overwrite[] };

export function isAdmin(guild: { owner: boolean; permissions: string }): boolean {
    return guild.owner || (BigInt(guild.permissions) & administrator) !== 0n;
}

// the id of the @everyone role is the guild id, every member has it
function getBasePermissions(member: Member, roles: Role[], guildId: string): bigint {
    return roles
        .filter((role) => role.id === guildId || member.roleIds.includes(role.id))
        .reduce((permissions, role) => permissions | BigInt(role.permissions), 0n);
}

function applyOverwrites(permissions: bigint, overwrites: Overwrite[]): bigint {
    const deny = overwrites.reduce((bits, overwrite) => bits | BigInt(overwrite.deny), 0n);
    const allow = overwrites.reduce((bits, overwrite) => bits | BigInt(overwrite.allow), 0n);

    return (permissions & ~deny) | allow;
}

export function canSendIn(channel: ChannelPermissions, member: Member, roles: Role[], guildId: string): boolean {
    let permissions = getBasePermissions(member, roles, guildId);

    if (permissions & administrator) return true;

    const overwrites = channel.permission_overwrites;
    const forRoles = overwrites.filter((overwrite) => overwrite.type === roleOverwrite);

    // the order matters, every step overrules the one before
    permissions = applyOverwrites(
        permissions,
        forRoles.filter((overwrite) => overwrite.id === guildId),
    );
    permissions = applyOverwrites(
        permissions,
        forRoles.filter((overwrite) => overwrite.id !== guildId && member.roleIds.includes(overwrite.id)),
    );
    permissions = applyOverwrites(
        permissions,
        overwrites.filter((overwrite) => overwrite.type === memberOverwrite && overwrite.id === member.userId),
    );

    const needed = viewChannel | sendMessages;

    return (permissions & needed) === needed;
}

export function canManageRoles(member: Member, roles: Role[], guildId: string): boolean {
    return (getBasePermissions(member, roles, guildId) & (manageRoles | administrator)) !== 0n;
}

export function isAboveRoles(member: Member, roles: Role[], roleIds: string[]): boolean {
    const own = roles.filter((role) => member.roleIds.includes(role.id));
    // a member without roles only has @everyone at position 0
    const highest = Math.max(0, ...own.map((role) => role.position));

    return roles.filter((role) => roleIds.includes(role.id)).every((role) => highest > role.position);
}
