import { afterEach, describe, expect, it, vi } from "vitest";
import type { Session } from "#lib/models/index.ts";
import { getSuggestions } from "#lib/server/api/autocomplete.ts";
import { GET } from "./+server.ts";

vi.mock("#lib/server/api/autocomplete.ts", () => ({ getSuggestions: vi.fn() }));

const session: Session = {
    userId: "1",
    username: "a",
    name: "a",
    avatar: null,
    accessToken: "t",
    expiresAt: Date.now() + 60_000
};

function call(search: string, user: Session | null = session) {
    const url = new URL(`http://localhost/configuration/suggestions${search}`);

    return GET({ url, locals: { session: user, theme: "system" } } as unknown as Parameters<typeof GET>[0]);
}

afterEach(() => vi.resetAllMocks());

describe("GET /configuration/suggestions", () => {
    it("answers 401 without a session", async () => {
        const res = await call("?type=teams&q=navi", null);

        expect(res.status).toBe(401);
        expect(getSuggestions).not.toHaveBeenCalled();
    });

    it.each(["?q=navi", "?type=tiers&q=navi", `?type=teams&q=${"a".repeat(129)}`])("rejects %s", async search => {
        expect((await call(search)).status).toBe(400);
        expect(getSuggestions).not.toHaveBeenCalled();
    });

    it("returns the suggestions", async () => {
        const suggestions = [{ name: "1 Natus Vincere", value: "Natus Vincere" }];
        vi.mocked(getSuggestions).mockResolvedValue(suggestions);

        const res = await call("?type=teams&q=navi");

        expect(getSuggestions).toHaveBeenCalledWith("teams", "navi");
        expect(res.headers.get("Cache-Control")).toBe("private, max-age=60");
        expect(await res.json()).toEqual(suggestions);
    });
});
