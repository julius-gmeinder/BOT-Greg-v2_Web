import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { botRequest, pathId, userRequest } from "./request.ts";

vi.mock("$app/env/private", () => ({ DISCORD_TOKEN: "bot-secret", DISCORD_CLIENT_ID: "42" }));

const fetchMock = vi.fn<typeof fetch>();

function rateLimited(retryAfter: number): Response {
    return Response.json({ retry_after: retryAfter }, { status: 429 });
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
});

describe("botRequest", () => {
    it("sends the bot token and a json body", async () => {
        fetchMock.mockResolvedValue(Response.json({}));

        await botRequest("POST", "/guilds/1/roles", { name: "a" });

        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe("https://discord.com/api/v10/guilds/1/roles");
        expect(init?.method).toBe("POST");
        expect(init?.body).toBe('{"name":"a"}');
        expect(new Headers(init?.headers).get("Authorization")).toBe("Bot bot-secret");
        expect(new Headers(init?.headers).get("Content-Type")).toBe("application/json");
    });

    it("waits retry_after and retries once", async () => {
        fetchMock.mockResolvedValueOnce(rateLimited(1)).mockResolvedValueOnce(Response.json({}));

        const promise = botRequest("GET", "/x");
        await vi.advanceTimersByTimeAsync(999);
        expect(fetchMock).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(1);
        expect((await promise).status).toBe(200);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("does not retry if it takes more than 5 seconds", async () => {
        fetchMock.mockResolvedValue(rateLimited(5.1));

        expect((await botRequest("GET", "/x")).status).toBe(429);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("never retries a second time", async () => {
        fetchMock.mockImplementation(() => Promise.resolve(rateLimited(1)));

        const promise = botRequest("GET", "/x");
        await vi.advanceTimersByTimeAsync(10_000);

        expect((await promise).status).toBe(429);
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("throws a plain error without the token on a network failure", async () => {
        fetchMock.mockRejectedValue(new Error("boom bot-secret"));

        const error = await botRequest("GET", "/x").catch((err: unknown) => err);

        expect(error).toBeInstanceOf(Error);
        expect(String((error as Error).stack)).not.toContain("bot-secret");
        expect((error as Error).cause).toBeUndefined();
    });
});

describe("userRequest", () => {
    it("sends the access token", async () => {
        fetchMock.mockResolvedValue(Response.json({}));

        await userRequest("user-token", "/users/@me");

        const [, init] = fetchMock.mock.calls[0];
        expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer user-token");
    });
});

describe("pathId", () => {
    it("accepts discord ids", () => {
        expect(pathId("1290620623470465034")).toBe("1290620623470465034");
    });

    it.each(["", "a", "1/../2", "1?x=1", "..", "1".repeat(23)])("rejects %j", (id) => {
        expect(() => pathId(id)).toThrow();
    });
});
