import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTextChannels } from "./channels.ts";
import { createRole, deleteRoles, getRoles } from "./roles.ts";

vi.mock("$app/env/private", () => ({ DISCORD_TOKEN: "bot-secret", DISCORD_CLIENT_ID: "42" }));

const fetchMock = vi.fn<typeof fetch>();

const roles = [
    { id: "10", name: "@everyone", color: 0, position: 0, permissions: "3072" },
    { id: "21", name: "boost", color: 5, position: 1, permissions: "0", tags: { premium_subscriber: null } },
    { id: "20", name: "mod", color: 0, position: 2, permissions: "0", tags: { bot_id: "1" } }
];

function channel(id: string, type: number, position: number, parent: string | null = null, deny = "0") {
    return {
        id,
        name: `c${id}`,
        type,
        position,
        parent_id: parent,
        permission_overwrites: [{ id: "10", type: 0, allow: "0", deny }]
    };
}

beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
});

describe("getTextChannels", () => {
    it("returns text channels in the order of discord", async () => {
        const channels = [
            channel("1", 4, 1),
            channel("2", 4, 0),
            channel("3", 0, 0, "1"),
            channel("4", 0, 1, "2", "2048"),
            channel("5", 0, 0, "2"),
            channel("6", 0, 7),
            channel("7", 2, 0)
        ];
        fetchMock.mockImplementation(input => {
            const url = input as string;

            if (url.endsWith("/channels")) {
                return Promise.resolve(Response.json(channels));
            }

            if (url.endsWith("/roles")) {
                return Promise.resolve(Response.json(roles));
            }

            return Promise.resolve(Response.json({ user: { id: "42" }, roles: [] }));
        });

        expect(await getTextChannels("10")).toEqual([
            { id: "6", name: "c6", canSend: true },
            { id: "5", name: "c5", canSend: true },
            { id: "4", name: "c4", canSend: false },
            { id: "3", name: "c3", canSend: true }
        ]);
    });
});

describe("getRoles", () => {
    it("sorts by position and marks the booster role", async () => {
        fetchMock.mockResolvedValue(Response.json(roles));

        const result = await getRoles("10");

        expect(result.map(role => role.id)).toEqual(["20", "21", "10"]);
        expect(result.map(role => role.isBooster)).toEqual([false, true, false]);
    });
});

describe("createRole", () => {
    it("creates a role without permissions", async () => {
        fetchMock.mockResolvedValue(Response.json({ id: "99" }));

        expect(await createRole("10", "Alerts")).toBe("99");
        expect(JSON.parse(fetchMock.mock.calls[0][1]?.body as string)).toEqual({
            name: "Alerts",
            color: 0xfbac18,
            permissions: "0"
        });
    });

    it("throws on failure", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 403 }));

        await expect(createRole("10", "Alerts")).rejects.toThrow("403");
    });
});

describe("deleteRoles", () => {
    it("continues after failures and never throws", async () => {
        fetchMock
            .mockRejectedValueOnce(new TypeError("fetch failed"))
            .mockResolvedValueOnce(new Response("", { status: 403 }))
            .mockResolvedValueOnce(new Response("", { status: 404 }))
            .mockResolvedValueOnce(new Response(null, { status: 204 }));

        await expect(deleteRoles("10", ["1", "2", "3", "../x", "4"])).resolves.toBeUndefined();
        expect(fetchMock.mock.calls.map(([url]) => (url as string).split("/").at(-1))).toEqual(["1", "2", "3", "4"]);
    });
});
