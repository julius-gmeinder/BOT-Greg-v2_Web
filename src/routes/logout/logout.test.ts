import { afterEach, describe, expect, it, vi } from "vitest";
import { type Cookies, isRedirect } from "@sveltejs/kit";
import type { Session } from "#lib/models/index.ts";
import { POST } from "./+server.ts";

const forgetUserGuilds = vi.hoisted(() => vi.fn());

vi.mock("#lib/server/discord/guilds.ts", () => ({ forgetUserGuilds }));

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

const session: Session = {
    userId: "42",
    username: "greg",
    name: "greg",
    avatar: null,
    accessToken: "secret-token",
    expiresAt: Date.now() + 60_000
};

async function logout(current: Session | null) {
    const deleted: string[] = [];
    const cookies = { delete: (name: string) => deleted.push(name) } as unknown as Cookies;
    const event = { cookies, locals: { session: current, theme: "system" } };
    let thrown: unknown;

    try {
        await POST(event as unknown as Parameters<typeof POST>[0]);
    } catch (err) {
        thrown = err;
    }

    return { thrown, deleted };
}

describe("logout", () => {
    it("revokes the token, deletes the cookie and forgets the guilds", async () => {
        const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(() =>
            Promise.resolve(new Response(null, { status: 200 }))
        );
        vi.stubGlobal("fetch", fetch);

        const { thrown, deleted } = await logout(session);
        const [url, init] = fetch.mock.calls[0];

        expect(isRedirect(thrown) && thrown.location).toBe("/");
        expect(url).toBe("https://discord.com/api/v10/oauth2/token/revoke");
        expect((init.body as URLSearchParams).get("token")).toBe("secret-token");
        expect(deleted).toEqual(["session"]);
        expect(forgetUserGuilds).toHaveBeenCalledWith("42");
    });

    it("works while discord is down, without logging the token", async () => {
        const log = vi.spyOn(console, "log").mockImplementation(() => {});
        vi.stubGlobal(
            "fetch",
            vi.fn(() => Promise.reject(new Error("network down")))
        );

        const { thrown, deleted } = await logout(session);

        expect(isRedirect(thrown)).toBe(true);
        expect(deleted).toEqual(["session"]);
        expect(log.mock.calls.join()).not.toContain("secret-token");
    });

    it("works without a session", async () => {
        const fetch = vi.fn();
        vi.stubGlobal("fetch", fetch);

        const { thrown, deleted } = await logout(null);

        expect(isRedirect(thrown)).toBe(true);
        expect(deleted).toEqual(["session"]);
        expect(fetch).not.toHaveBeenCalled();
    });
});
