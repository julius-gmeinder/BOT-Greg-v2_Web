import { error, redirect } from "@sveltejs/kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionResult, ApiResult, Filter, FilterProps, GuildSettings, Role } from "#lib/models/index.ts";
import * as guildsApi from "#lib/server/api/guilds.ts";
import * as filtersApi from "#lib/server/api/filters.ts";
import * as roleLinksApi from "#lib/server/api/role-links.ts";
import * as rolesApi from "#lib/server/api/roles.ts";
import * as settingsApi from "#lib/server/api/settings.ts";
import * as discordPermissions from "#lib/server/discord/permissions.ts";
import * as discordRoles from "#lib/server/discord/roles.ts";
import {
    addFilter,
    deleteFilter,
    getLinkableRoles,
    linkRoles,
    resetGuild,
    saveSettings,
    unlinkRoles,
} from "./role-management.ts";

vi.mock("#lib/server/logger.ts", () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock("#lib/server/api/guilds.ts", () => ({ resetGuild: vi.fn() }));
vi.mock("#lib/server/api/filters.ts", () => ({ getFilters: vi.fn(), addFilter: vi.fn(), deleteFilters: vi.fn() }));
vi.mock("#lib/server/api/role-links.ts", () => ({
    getRoleLinksTree: vi.fn(),
    addRoleLink: vi.fn(),
    deleteRoleLink: vi.fn(),
}));
vi.mock("#lib/server/api/roles.ts", () => ({ getGregRoleIds: vi.fn() }));
vi.mock("#lib/server/api/settings.ts", () => ({ getSettings: vi.fn(), setSettings: vi.fn() }));
vi.mock("#lib/server/discord/guilds.ts", () => ({ getGregMember: vi.fn() }));
vi.mock("#lib/server/discord/permissions.ts", () => ({ canManageRoles: vi.fn(), isAboveRoles: vi.fn() }));
vi.mock("#lib/server/discord/roles.ts", () => ({ getRoles: vi.fn(), createRole: vi.fn(), deleteRoles: vi.fn() }));

const getSettings = vi.mocked(settingsApi.getSettings);
const setSettings = vi.mocked(settingsApi.setSettings);
const getFilters = vi.mocked(filtersApi.getFilters);
const addFilterInApi = vi.mocked(filtersApi.addFilter);
const deleteFilters = vi.mocked(filtersApi.deleteFilters);
const getGregRoleIds = vi.mocked(rolesApi.getGregRoleIds);
const getTree = vi.mocked(roleLinksApi.getRoleLinksTree);
const addRoleLink = vi.mocked(roleLinksApi.addRoleLink);
const deleteRoleLink = vi.mocked(roleLinksApi.deleteRoleLink);
const resetInApi = vi.mocked(guildsApi.resetGuild);
const getRoles = vi.mocked(discordRoles.getRoles);
const createRole = vi.mocked(discordRoles.createRole);
const deleteRoles = vi.mocked(discordRoles.deleteRoles);
const canManageRoles = vi.mocked(discordPermissions.canManageRoles);
const isAboveRoles = vi.mocked(discordPermissions.isAboveRoles);

const guild = "100";

const off: GuildSettings = {
    alertsPaused: false,
    mentionOnDelays: false,
    mentionOnResults: false,
    censorResults: false,
    roleManagement: false,
};
const on: GuildSettings = { ...off, roleManagement: true };

const props: FilterProps = { team: null, event: null, eventTier: 0, vrsRank: null, hltvCoverage: null };

function filter(id: string, roleDiscordId: string | null = null): Filter {
    return { ...props, id, nr: Number(id), roleDiscordId, eventEnded: false };
}

function role(id: string, isBooster = false): Role {
    return { id, name: id, color: 0, position: 1, permissions: "0", isBooster };
}

function ok<T>(data: T): ApiResult<T> {
    return { ok: true, data };
}

function failed(code: string | null): ApiResult<never> {
    return { ok: false, code, message: code === null ? "Greg isnt reachable right now" : `api: ${code}` };
}

const saved = (settings: GuildSettings) => ok({ newSettings: settings, roleDiscordIdsToDelete: [] });

function message(result: ActionResult): string {
    return result.ok ? "" : result.message;
}

beforeEach(() => {
    vi.resetAllMocks();

    let nr = 0;
    createRole.mockImplementation(() => Promise.resolve(`new${++nr}`));
    canManageRoles.mockReturnValue(true);
    isAboveRoles.mockReturnValue(true);
    getRoles.mockResolvedValue([role(guild)]);
    getSettings.mockResolvedValue(off);
    getFilters.mockResolvedValue([filter("1"), filter("2")]);
    getGregRoleIds.mockResolvedValue([]);
    setSettings.mockResolvedValue(saved(on));
});

describe("saveSettings, enable", () => {
    const enable = () => saveSettings(guild, { roleManagement: true });

    it("creates the alert role and one role per filter", async () => {
        expect(await enable()).toEqual({ ok: true });

        expect(createRole.mock.calls.map((call) => call[1])).toEqual([
            "🔴 Alerts",
            "⭕ Alerts: Major",
            "⭕ Alerts: Major",
        ]);
        expect(setSettings).toHaveBeenCalledExactlyOnceWith(guild, {
            ...on,
            alertRoleDiscordId: "new1",
            filterRoles: [
                { filterId: "1", roleDiscordId: "new2" },
                { filterId: "2", roleDiscordId: "new3" },
            ],
        });
        expect(deleteRoles).not.toHaveBeenCalled();
    });

    it.each([
        ["roleManagement", "enabled by someone else"],
        ["filterRoles", "filters have been changed"],
        ["other", "api: other"],
    ])("deletes the new roles if the api answers %s", async (code, text) => {
        setSettings.mockResolvedValue(failed(code));

        const result = await enable();

        expect(message(result)).toContain(text);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1", "new2", "new3"]);
    });

    it("deletes the created roles if one cant be created", async () => {
        createRole.mockResolvedValueOnce("a").mockResolvedValueOnce("b").mockRejectedValueOnce(new Error("boom"));

        expect((await enable()).ok).toBe(false);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a", "b"]);
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("deletes the roles if the settings cant be read again before saving", async () => {
        getSettings.mockResolvedValueOnce(off).mockImplementation(() => error(502, "api down"));

        expect(await enable()).toEqual({ ok: false, message: "api down" });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1", "new2", "new3"]);
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("creates nothing without Manage Roles", async () => {
        canManageRoles.mockReturnValue(false);

        expect(message(await enable())).toContain("Manage Roles");
        expect(createRole).not.toHaveBeenCalled();
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("creates nothing if the server would exceed 250 roles", async () => {
        getRoles.mockResolvedValue(Array.from({ length: 248 }, (_, i) => role(String(i))));

        expect(message(await enable())).toContain("250");
        expect(createRole).not.toHaveBeenCalled();
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("allows exactly 250 roles", async () => {
        getRoles.mockResolvedValue(Array.from({ length: 247 }, (_, i) => role(String(i))));

        expect(await enable()).toEqual({ ok: true });
    });

    it("sends no role ids if it is enabled already", async () => {
        getSettings.mockResolvedValue(on);

        expect(await saveSettings(guild, { roleManagement: true, censorResults: true })).toEqual({ ok: true });
        expect(createRole).not.toHaveBeenCalled();
        expect(setSettings).toHaveBeenCalledExactlyOnceWith(guild, { ...on, censorResults: true });
    });

    it("drops the new roles if it got enabled while they were created", async () => {
        getSettings.mockResolvedValueOnce(off).mockResolvedValue({ ...on, alertsPaused: true });

        expect(await enable()).toEqual({ ok: true });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1", "new2", "new3"]);
        expect(setSettings).toHaveBeenCalledExactlyOnceWith(guild, { ...on, alertsPaused: true });
    });

    describe("if the api request fails without an answer", () => {
        beforeEach(() => setSettings.mockResolvedValue(failed(null)));

        it("keeps the roles if the change was applied", async () => {
            getSettings.mockResolvedValueOnce(off).mockResolvedValueOnce(off).mockResolvedValue(on);
            getGregRoleIds.mockResolvedValue(["new1", "new2", "new3"]);

            expect(await enable()).toEqual({ ok: true });
            expect(deleteRoles).not.toHaveBeenCalled();
        });

        it("deletes the roles if it was not applied", async () => {
            expect((await enable()).ok).toBe(false);
            expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1", "new2", "new3"]);
        });

        it("keeps the roles if that cant be checked", async () => {
            getSettings
                .mockResolvedValueOnce(off)
                .mockResolvedValueOnce(off)
                .mockImplementation(() => error(502, "api down"));

            expect(message(await enable())).toContain("reload");
            expect(deleteRoles).not.toHaveBeenCalled();
        });
    });
});

describe("saveSettings, other changes", () => {
    it("takes unchanged settings from the api", async () => {
        getSettings.mockResolvedValue({ ...off, mentionOnDelays: true, censorResults: true });

        await saveSettings(guild, { alertsPaused: true });

        expect(setSettings).toHaveBeenCalledExactlyOnceWith(guild, {
            ...off,
            mentionOnDelays: true,
            censorResults: true,
            alertsPaused: true,
        });
        expect(createRole).not.toHaveBeenCalled();
    });

    it("saves nothing without a change", async () => {
        expect(await saveSettings(guild, { alertsPaused: false })).toEqual({ ok: true });
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("turns thrown http errors into a result", async () => {
        getSettings.mockImplementation(() => error(502, "api down"));

        expect(await saveSettings(guild, { alertsPaused: true })).toEqual({ ok: false, message: "api down" });
    });

    it("turns unknown errors into a result", async () => {
        getSettings.mockRejectedValue(new Error("boom"));

        expect((await saveSettings(guild, { alertsPaused: true })).ok).toBe(false);
    });

    it("rethrows redirects", async () => {
        getSettings.mockImplementation(() => redirect(303, "/login"));

        await expect(saveSettings(guild, {})).rejects.toMatchObject({ status: 303 });
    });
});

describe("saveSettings, disable", () => {
    const disable = () => saveSettings(guild, { roleManagement: false });

    beforeEach(() => {
        getSettings.mockResolvedValue(on);
        getGregRoleIds.mockResolvedValue(["a", "b"]);
        setSettings.mockResolvedValue(ok({ newSettings: off, roleDiscordIdsToDelete: ["a", "b"] }));
    });

    it("deletes the returned roles", async () => {
        expect(await disable()).toEqual({ ok: true });
        expect(setSettings).toHaveBeenCalledExactlyOnceWith(guild, off);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a", "b"]);
    });

    it("does not call the api if greg is below one of the roles", async () => {
        isAboveRoles.mockReturnValue(false);

        expect(message(await disable())).toContain("above");
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("does not call the api without Manage Roles", async () => {
        canManageRoles.mockReturnValue(false);

        expect((await disable()).ok).toBe(false);
        expect(setSettings).not.toHaveBeenCalled();
    });

    it("keeps the roles if the api refuses", async () => {
        setSettings.mockResolvedValue(failed("other"));

        expect((await disable()).ok).toBe(false);
        expect(deleteRoles).not.toHaveBeenCalled();
    });

    it("deletes the roles if an unanswered request was applied", async () => {
        setSettings.mockResolvedValue(failed(null));
        getSettings.mockResolvedValueOnce(on).mockResolvedValue(off);

        expect(await disable()).toEqual({ ok: true });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a", "b"]);
    });

    it("keeps the roles if an unanswered request was not applied", async () => {
        setSettings.mockResolvedValue(failed(null));

        expect((await disable()).ok).toBe(false);
        expect(deleteRoles).not.toHaveBeenCalled();
    });
});

describe("resetGuild", () => {
    beforeEach(() => {
        getGregRoleIds.mockResolvedValue(["a"]);
        resetInApi.mockResolvedValue(ok(["a"]));
    });

    it("deletes the returned roles", async () => {
        expect(await resetGuild(guild)).toEqual({ ok: true });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a"]);
    });

    it.each([
        ["without Manage Roles", canManageRoles],
        ["if greg is below a role", isAboveRoles],
    ])("does not call the api %s", async (_, check) => {
        check.mockReturnValue(false);

        expect((await resetGuild(guild)).ok).toBe(false);
        expect(resetInApi).not.toHaveBeenCalled();
    });

    it("needs no Manage Roles without roles", async () => {
        getGregRoleIds.mockResolvedValue([]);
        canManageRoles.mockReturnValue(false);
        resetInApi.mockResolvedValue(ok([]));

        expect(await resetGuild(guild)).toEqual({ ok: true });
        expect(resetInApi).toHaveBeenCalledOnce();
    });

    it("keeps the roles if the api fails", async () => {
        resetInApi.mockResolvedValue(failed("other"));

        expect((await resetGuild(guild)).ok).toBe(false);
        expect(deleteRoles).not.toHaveBeenCalled();
    });

    it("deletes the roles if an unanswered request was applied", async () => {
        resetInApi.mockResolvedValue(failed(null));
        getGregRoleIds.mockResolvedValueOnce(["a"]).mockResolvedValue([]);

        expect(await resetGuild(guild)).toEqual({ ok: true });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a"]);
    });
});

describe("addFilter", () => {
    const add = () => addFilter(guild, props);

    beforeEach(() => addFilterInApi.mockResolvedValue(ok(null)));

    it("adds no role while the role management is off", async () => {
        expect(await add()).toEqual({ ok: true });
        expect(createRole).not.toHaveBeenCalled();
        expect(addFilterInApi).toHaveBeenCalledExactlyOnceWith(guild, props, null);
    });

    it("creates the role first", async () => {
        getSettings.mockResolvedValue(on);

        expect(await add()).toEqual({ ok: true });
        expect(createRole).toHaveBeenCalledExactlyOnceWith(guild, "⭕ Alerts: Major");
        expect(addFilterInApi).toHaveBeenCalledExactlyOnceWith(guild, props, "new1");
        expect(createRole.mock.invocationCallOrder[0]).toBeLessThan(addFilterInApi.mock.invocationCallOrder[0]);
    });

    it.each([
        ["limit", "maximum amount of filters (20)"],
        ["duplicate", "already exists"],
        ["roleManagement", "just been changed"],
        ["roleRequired", "just been changed"],
    ])("deletes the new role on %s", async (code, text) => {
        getSettings.mockResolvedValue(on);
        addFilterInApi.mockResolvedValue(failed(code));

        expect(message(await add())).toContain(text);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1"]);
    });

    it("does not call the api if the role cant be created", async () => {
        getSettings.mockResolvedValue(on);
        createRole.mockRejectedValue(new Error("boom"));

        expect((await add()).ok).toBe(false);
        expect(addFilterInApi).not.toHaveBeenCalled();
    });

    it("does not call the api without Manage Roles", async () => {
        getSettings.mockResolvedValue(on);
        canManageRoles.mockReturnValue(false);

        expect(message(await add())).toContain("Manage Roles");
        expect(createRole).not.toHaveBeenCalled();
        expect(addFilterInApi).not.toHaveBeenCalled();
    });

    it("creates nothing at 250 roles", async () => {
        getSettings.mockResolvedValue(on);
        getRoles.mockResolvedValue(Array.from({ length: 250 }, (_, i) => role(String(i))));

        expect(message(await add())).toContain("250");
        expect(createRole).not.toHaveBeenCalled();
    });

    it("keeps the role if an unanswered request was applied", async () => {
        getSettings.mockResolvedValue(on);
        addFilterInApi.mockResolvedValue(failed(null));
        getFilters.mockResolvedValue([filter("3", "new1")]);

        expect(await add()).toEqual({ ok: true });
        expect(deleteRoles).not.toHaveBeenCalled();
    });

    it("deletes the role if an unanswered request was not applied", async () => {
        getSettings.mockResolvedValue(on);
        addFilterInApi.mockResolvedValue(failed(null));

        expect((await add()).ok).toBe(false);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["new1"]);
    });

    it("keeps the role if that cant be checked", async () => {
        getSettings.mockResolvedValue(on);
        addFilterInApi.mockResolvedValue(failed(null));
        getFilters.mockImplementation(() => error(502, "api down"));

        expect(message(await add())).toContain("reload");
        expect(deleteRoles).not.toHaveBeenCalled();
    });
});

describe("deleteFilter", () => {
    beforeEach(() => {
        getFilters.mockResolvedValue([filter("1", "a"), filter("2")]);
        deleteFilters.mockResolvedValue(ok(["a"]));
    });

    it("deletes the filter and the returned roles", async () => {
        expect(await deleteFilter(guild, "1")).toEqual({ ok: true });
        expect(deleteFilters).toHaveBeenCalledExactlyOnceWith(guild, ["1"]);
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a"]);
    });

    it.each([
        ["without Manage Roles", canManageRoles],
        ["if greg is below the role", isAboveRoles],
    ])("does not call the api %s", async (_, check) => {
        check.mockReturnValue(false);

        expect((await deleteFilter(guild, "1")).ok).toBe(false);
        expect(deleteFilters).not.toHaveBeenCalled();
    });

    it("needs no permissions for a filter without role", async () => {
        canManageRoles.mockReturnValue(false);
        deleteFilters.mockResolvedValue(ok([]));

        expect(await deleteFilter(guild, "2")).toEqual({ ok: true });
    });

    it("explains an unknown filter", async () => {
        expect(message(await deleteFilter(guild, "9"))).toContain("filter");
        expect(deleteFilters).not.toHaveBeenCalled();
    });

    it("deletes the role if an unanswered request was applied", async () => {
        deleteFilters.mockResolvedValue(failed(null));
        getFilters.mockResolvedValueOnce([filter("1", "a")]).mockResolvedValue([]);

        expect(await deleteFilter(guild, "1")).toEqual({ ok: true });
        expect(deleteRoles).toHaveBeenCalledExactlyOnceWith(guild, ["a"]);
    });
});

describe("role links", () => {
    beforeEach(() => {
        getGregRoleIds.mockResolvedValue(["greg"]);
        getRoles.mockResolvedValue([role("greg"), role("member"), role("boost", true), role(guild)]);
        addRoleLink.mockResolvedValue(ok(null));
        deleteRoleLink.mockResolvedValue(ok(null));
        getTree.mockResolvedValue([{ botRoleDiscordId: "greg", linkedRoleDiscordIds: ["member"] }]);
    });

    it("lists the linkable roles", () => {
        const roles = [role("greg"), role("member"), role("boost", true), role(guild)];

        expect(getLinkableRoles(roles, ["greg"], guild)).toEqual([role("member")]);
    });

    it("links two roles", async () => {
        expect(await linkRoles(guild, "greg", "member")).toEqual({ ok: true });
        expect(addRoleLink).toHaveBeenCalledExactlyOnceWith(guild, "greg", "member");
    });

    it.each([
        ["member", "member"],
        ["foreign", "member"],
        ["greg", "foreign"],
        ["greg", "greg"],
        ["greg", "boost"],
        ["greg", guild],
    ])("does not link %s with %s", async (botRole, linkedRole) => {
        expect((await linkRoles(guild, botRole, linkedRole)).ok).toBe(false);
        expect(addRoleLink).not.toHaveBeenCalled();
    });

    it("does not link a greg role that is gone from the server", async () => {
        getGregRoleIds.mockResolvedValue(["gone"]);

        expect((await linkRoles(guild, "gone", "member")).ok).toBe(false);
        expect(addRoleLink).not.toHaveBeenCalled();
    });

    it.each([
        ["limit", "maximum amount of links (20)"],
        ["duplicate", "already linked"],
        ["roleManagement", "disabled"],
    ])("explains %s", async (code, text) => {
        addRoleLink.mockResolvedValue(failed(code));

        expect(message(await linkRoles(guild, "greg", "member"))).toContain(text);
    });

    it("unlinks a pair of this server", async () => {
        expect(await unlinkRoles(guild, "greg", "member")).toEqual({ ok: true });
        expect(deleteRoleLink).toHaveBeenCalledExactlyOnceWith("greg", "member");
    });

    it.each([
        ["other", "member"],
        ["greg", "other"],
    ])("does not unlink %s from %s", async (botRole, linkedRole) => {
        expect((await unlinkRoles(guild, botRole, linkedRole)).ok).toBe(false);
        expect(deleteRoleLink).not.toHaveBeenCalled();
    });
});
