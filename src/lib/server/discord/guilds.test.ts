import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "#lib/models/index.ts";
import { forgetUserGuilds, getGregMember, getUserGuilds } from "./guilds.ts";

vi.mock("$app/env/private", () => ({ DISCORD_TOKEN: "bot-secret", DISCORD_CLIENT_ID: "42" }));

const fetchMock = vi.fn<typeof fetch>();
const session: Session = { userId: "1", username: "a", name: "a", avatar: null, accessToken: "token", expiresAt: 0 };

function guildList(): Response {
    return Response.json([
        { id: "10", name: "mine", icon: null, owner: true, permissions: "0" },
        { id: "11", name: "other", icon: "abc", owner: false, permissions: "32" }
    ]);
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    forgetUserGuilds(session.userId);
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
});

describe("getUserGuilds", () => {
    it("maps the guilds", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(guildList()));

        expect(await getUserGuilds(session)).toEqual([
            { id: "10", name: "mine", icon: null, isAdmin: true },
            { id: "11", name: "other", icon: "abc", isAdmin: false }
        ]);
    });

    it("caches for 60 seconds", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(guildList()));

        await getUserGuilds(session);
        await vi.advanceTimersByTimeAsync(59_000);
        await getUserGuilds(session);
        expect(fetchMock).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(2000);
        await getUserGuilds(session);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("shares one request between parallel calls", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(guildList()));

        const [first, second] = await Promise.all([getUserGuilds(session), getUserGuilds(session)]);

        expect(first).toBe(second);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("does not cache failures", async () => {
        fetchMock.mockResolvedValueOnce(new Response("", { status: 500 }));
        fetchMock.mockImplementation(() => Promise.resolve(guildList()));

        await expect(getUserGuilds(session)).rejects.toMatchObject({ status: 502 });
        expect(await getUserGuilds(session)).toHaveLength(2);
    });

    it("returns null on 401 and does not cache it", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(new Response("", { status: 401 })));

        expect(await getUserGuilds(session)).toBeNull();
        expect(await getUserGuilds(session)).toBeNull();
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("does not reuse the result of another token", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(guildList()));

        await getUserGuilds(session);
        await getUserGuilds({ ...session, accessToken: "new" });

        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});

describe("getGregMember", () => {
    it("loads greg as member", async () => {
        fetchMock.mockResolvedValue(Response.json({ user: { id: "42" }, roles: ["5"] }));

        expect(await getGregMember("10")).toEqual({ userId: "42", roleIds: ["5"] });
        expect(fetchMock.mock.calls[0][0]).toBe("https://discord.com/api/v10/guilds/10/members/42");
    });

    it.each([403, 404])("says greg is missing on %i", async status => {
        fetchMock.mockResolvedValue(new Response("", { status }));

        await expect(getGregMember("10")).rejects.toMatchObject({ status: 404, body: { code: "gregMissing" } });
    });

    it("answers 502 if discord is down", async () => {
        fetchMock.mockRejectedValue(new TypeError("fetch failed"));

        await expect(getGregMember("10")).rejects.toMatchObject({ status: 502 });
    });

    it("never requests a path with an invalid id", async () => {
        await expect(getGregMember("../1")).rejects.toThrow();
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
