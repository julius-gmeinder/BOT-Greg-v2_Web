import { afterEach, describe, expect, it, vi } from "vitest";
import { type Cookies, isHttpError, isRedirect } from "@sveltejs/kit";
import { decryptSession } from "#lib/server/session.ts";
import { GET } from "./+server.ts";

afterEach(() => {
    vi.unstubAllGlobals();
});

const cookie = JSON.stringify({ state: "the-state", returnTo: "/configuration/1" });

// runs the handler and returns what it threw, together with the cookies it touched
async function callback(query: string, stateCookie: string | undefined = cookie) {
    const set = new Map<string, string>();
    const deleted: string[] = [];
    const cookies = {
        get: () => stateCookie,
        set: (name: string, value: string) => set.set(name, value),
        delete: (name: string) => deleted.push(name)
    } as unknown as Cookies;

    const event = { cookies, url: new URL(`http://localhost/login/callback?${query}`) };
    let thrown: unknown;

    try {
        await GET(event as unknown as Parameters<typeof GET>[0]);
    } catch (err) {
        thrown = err;
    }

    return { thrown, set, deleted };
}

function stubDiscord(tokenStatus = 200) {
    const fetch = vi.fn((url: string) => {
        if (url.endsWith("/oauth2/token")) {
            return Promise.resolve(
                Response.json({ access_token: "token", expires_in: 30 * 24 * 3600 }, { status: tokenStatus })
            );
        }

        return Promise.resolve(Response.json({ id: "42", username: "greg", global_name: null, avatar: null }));
    });
    vi.stubGlobal("fetch", fetch);

    return fetch;
}

describe("login callback", () => {
    it.each([
        ["code=1&state=wrong-st!", cookie],
        ["code=1&state=x", cookie],
        ["code=1", cookie],
        ["code=1&state=the-state", ""],
        ["code=1&state=the-state", "not json"],
        ["code=1&state=", JSON.stringify({ state: "", returnTo: "/" })]
    ])("rejects %s with cookie %j", async (query, stateCookie) => {
        const fetch = stubDiscord();
        const { thrown, set, deleted } = await callback(query, stateCookie);

        expect(isHttpError(thrown, 400)).toBe(true);
        expect(fetch).not.toHaveBeenCalled();
        expect(set.size).toBe(0);
        expect(deleted).toEqual(["login_state"]);
    });

    it("goes back to the start page if the user cancelled", async () => {
        const { thrown } = await callback("error=access_denied&state=the-state");

        expect(isRedirect(thrown) && thrown.location).toBe("/");
    });

    it("logs in, with a session of at most 7 days", async () => {
        stubDiscord();
        const { thrown, set } = await callback("code=1&state=the-state");
        const session = decryptSession(set.get("session") ?? "");

        expect(isRedirect(thrown) && thrown.location).toBe("/configuration/1");
        expect(session).toMatchObject({ userId: "42", name: "greg", accessToken: "token" });
        expect(session?.expiresAt).toBeLessThanOrEqual(Date.now() + 7 * 24 * 3600 * 1000);
    });

    it("answers with 502 if discord fails", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        stubDiscord(500);
        const { thrown, set } = await callback("code=1&state=the-state");

        expect(isHttpError(thrown, 502)).toBe(true);
        expect(set.size).toBe(0);
    });
});
