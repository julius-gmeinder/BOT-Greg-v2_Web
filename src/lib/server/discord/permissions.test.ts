import { describe, expect, it } from "vitest";
import type { Member, Role } from "#lib/models/index.ts";
import { canManageRoles, canSendIn, isAboveRoles, isAdmin } from "./permissions.ts";

const administrator = 1n << 3n;
const view = 1n << 10n;
const send = 1n << 11n;
const manageRoles = 1n << 28n;

const guildId = "100";
const member: Member = { userId: "1", roleIds: ["200", "300"] };

function role(id: string, permissions = 0n, position = 0): Role {
    return { id, name: id, color: 0, position, permissions: permissions.toString(), isBooster: false };
}

function overwrite(id: string, allow = 0n, deny = 0n, type = 0) {
    return { id, type, allow: allow.toString(), deny: deny.toString() };
}

function canSend(overwrites: ReturnType<typeof overwrite>[], roles = [role(guildId, view | send), role("200")]) {
    return canSendIn({ permission_overwrites: overwrites }, member, roles, guildId);
}

describe("isAdmin", () => {
    it("accepts the owner without any bits", () => {
        expect(isAdmin({ owner: true, permissions: "0" })).toBe(true);
    });

    it("accepts the administrator bit", () => {
        expect(isAdmin({ owner: false, permissions: "8" })).toBe(true);
    });

    it("rejects manage server only", () => {
        expect(isAdmin({ owner: false, permissions: (1n << 5n).toString() })).toBe(false);
    });

    it("handles permissions above 2^53", () => {
        expect(isAdmin({ owner: false, permissions: ((1n << 60n) | administrator).toString() })).toBe(true);
        expect(isAdmin({ owner: false, permissions: ((1n << 60n) | 7n).toString() })).toBe(false);
    });
});

describe("canSendIn", () => {
    it("uses the base permissions of @everyone and the member roles", () => {
        expect(canSend([])).toBe(true);
        expect(canSend([], [role(guildId, view), role("300", send)])).toBe(true);
    });

    it("needs view channel and send messages", () => {
        expect(canSend([], [role(guildId, view)])).toBe(false);
        expect(canSend([], [role(guildId, send)])).toBe(false);
    });

    it("ignores roles greg does not have", () => {
        expect(canSend([], [role(guildId, view), role("999", send)])).toBe(false);
    });

    it("allows if denied for @everyone but allowed for gregs role", () => {
        expect(canSend([overwrite(guildId, 0n, view | send), overwrite("200", view | send)])).toBe(true);
    });

    it("applies all role denies before all role allows", () => {
        expect(canSend([overwrite("200", send), overwrite("300", 0n, send)])).toBe(true);
        expect(canSend([overwrite("300", 0n, send), overwrite("200", send)])).toBe(true);
    });

    it("denies through a role overwrite", () => {
        expect(canSend([overwrite("200", 0n, send)])).toBe(false);
    });

    it("lets the member deny win", () => {
        expect(canSend([overwrite("200", view | send), overwrite("1", 0n, send, 1)])).toBe(false);
    });

    it("lets the member allow win", () => {
        expect(canSend([overwrite("200", 0n, send), overwrite("1", send, 0n, 1)])).toBe(true);
    });

    it("ignores overwrites of other members and roles", () => {
        expect(canSend([overwrite("2", 0n, send, 1), overwrite("999", 0n, send)])).toBe(true);
    });

    it("lets administrator ignore everything", () => {
        const roles = [role(guildId), role("200", administrator)];
        const overwrites = [overwrite(guildId, 0n, view | send), overwrite("1", 0n, view | send, 1)];

        expect(canSend(overwrites, roles)).toBe(true);
    });
});

describe("canManageRoles", () => {
    it("accepts manage roles or administrator", () => {
        expect(canManageRoles(member, [role(guildId), role("200", manageRoles)], guildId)).toBe(true);
        expect(canManageRoles(member, [role(guildId), role("300", administrator)], guildId)).toBe(true);
        expect(canManageRoles(member, [role(guildId, manageRoles)], guildId)).toBe(true);
    });

    it("rejects without the permission", () => {
        expect(canManageRoles(member, [role(guildId, send), role("999", manageRoles)], guildId)).toBe(false);
    });
});

describe("isAboveRoles", () => {
    const roles = [role("200", 0n, 5), role("300", 0n, 2), role("low", 0n, 4), role("same", 0n, 5)];

    it("needs the highest role to be above all of them", () => {
        expect(isAboveRoles(member, roles, ["low", "300x"])).toBe(true);
    });

    it("is false for an equal position", () => {
        expect(isAboveRoles(member, roles, ["low", "same"])).toBe(false);
    });

    it("ignores missing roles", () => {
        expect(isAboveRoles(member, roles, ["gone"])).toBe(true);
    });

    it("is false for a member without roles", () => {
        expect(isAboveRoles({ userId: "1", roleIds: [] }, roles, ["low"])).toBe(false);
    });
});
