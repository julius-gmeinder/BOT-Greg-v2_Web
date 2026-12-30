import { beforeEach, describe, expect, it, vi } from "vitest";
import { type Cookies, isHttpError, isRedirect } from "@sveltejs/kit";
import type { Session, UserGuild } from "#lib/models/index.ts";
import { requireAdmin, requireSession } from "./access.ts";
import { getUserGuilds } from "./discord/guilds.ts";
import { deleteSessionCookie } from "./session.ts";

vi.mock("./discord/guilds.ts", () => ({ getUserGuilds: vi.fn(), forgetUserGuilds: vi.fn() }));
vi.mock("./session.ts", () => ({ deleteSessionCookie: vi.fn() }));

const session: Session = { userId: "1", username: "a", name: "a", avatar: null, accessToken: "token", expiresAt: 0 };
const guilds: UserGuild[] = [
    { id: "10", name: "admin here", icon: null, isAdmin: true },
    { id: "11", name: "member here", icon: null, isAdmin: false }
];
const cookies = {} as Cookies;

function event(current: Session | null) {
    return {
        locals: { session: current, theme: "system" as const },
        cookies,
        url: new URL("http://localhost/configuration/10/alerts?/save")
    };
}

async function thrown(promise: Promise<unknown>): Promise<unknown> {
    return promise.then(
        () => {
            throw new Error("did not throw");
        },
        (err: unknown) => err
    );
}

const loginRedirect = { status: 303, location: "/login?returnTo=%2Fconfiguration%2F10%2Falerts" };

beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getUserGuilds).mockResolvedValue(guilds);
});

describe("requireAdmin", () => {
    it("returns the guild for an admin", async () => {
        expect(await requireAdmin(event(session), "10")).toEqual(guilds[0]);
        expect(deleteSessionCookie).not.toHaveBeenCalled();
    });

    it("redirects to the login without a session", async () => {
        const err = await thrown(requireAdmin(event(null), "10"));

        expect(isRedirect(err)).toBe(true);
        expect(err).toMatchObject(loginRedirect);
        expect(deleteSessionCookie).toHaveBeenCalledWith(cookies);
        expect(getUserGuilds).not.toHaveBeenCalled();
    });

    it("deletes the cookie and redirects if discord says 401", async () => {
        vi.mocked(getUserGuilds).mockResolvedValue(null);

        const err = await thrown(requireAdmin(event(session), "10"));

        expect(err).toMatchObject(loginRedirect);
        expect(deleteSessionCookie).toHaveBeenCalledWith(cookies);
    });

    it.each(["11", "999", "../10"])("forbids %s", async guildId => {
        const err = await thrown(requireAdmin(event(session), guildId));

        expect(isHttpError(err, 403)).toBe(true);
    });
});

describe("requireSession", () => {
    it("returns the session", () => {
        expect(requireSession(event(session))).toBe(session);
    });

    it("redirects without a session", () => {
        expect(() => requireSession(event(null))).toThrow();
    });
});
