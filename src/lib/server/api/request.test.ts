import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFromApi, readErrorCode, sendToApi } from "./request.ts";

const env = vi.hoisted(() => ({ API_BASE: "http://api.test" }));
vi.mock("$app/env/private", () => env);

const locals = vi.hoisted(() => ({ session: null as { userId: string; username: string } | null }));
vi.mock("$app/server", () => ({
    getRequestEvent: () => ({ locals, url: new URL("http://localhost/configuration/1/filters?/add") })
}));

const fetchMock = vi.fn<typeof fetch>();
const unreachable = "Greg isnt reachable right now, please try again in a moment";

beforeEach(() => {
    env.API_BASE = "http://api.test";
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
});

describe("getFromApi", () => {
    it.each(["http://api.test", "http://api.test/"])("works with the base %s", async base => {
        env.API_BASE = base;
        fetchMock.mockResolvedValue(Response.json([1]));

        expect(await getFromApi("api/Filters", { guildDiscordId: "1&x" })).toEqual([1]);
        expect(fetchMock.mock.calls[0][0]).toBe("http://api.test/api/Filters?guildDiscordId=1%26x");
    });

    it("says greg is missing on 404", async () => {
        fetchMock.mockResolvedValue(new Response("", { status: 404 }));

        await expect(getFromApi("api/Settings")).rejects.toMatchObject({ status: 404, body: { code: "gregMissing" } });
    });

    it.each([
        () => Promise.resolve(new Response("", { status: 500 })),
        () => Promise.resolve(new Response("<html>", { status: 200 })),
        () => Promise.reject(new TypeError("fetch failed"))
    ])("answers 502 otherwise", async respond => {
        fetchMock.mockImplementation(respond);

        await expect(getFromApi("api/Settings")).rejects.toMatchObject({ status: 502, body: { message: unreachable } });
    });
});

describe("sendToApi", () => {
    it("tells the api who it was", async () => {
        locals.session = { userId: "42", username: "jül" };
        fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
        await sendToApi("POST", "api/Filters");
        locals.session = null;

        expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({
            "X-Source": "Web",
            "X-User-Discord-Id": "42",
            "X-Trigger": encodeURIComponent("/filters?/add"),
            "X-User-Name": "j%C3%BCl"
        });
    });

    it("returns null on 204", async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

        expect(await sendToApi("POST", "api/Filters", { body: { a: 1 } })).toEqual({ ok: true, data: null });
        expect(fetchMock.mock.calls[0][1]?.body).toBe('{"a":1}');
    });

    it("returns the data", async () => {
        fetchMock.mockResolvedValue(Response.json(["1"]));

        expect(await sendToApi("PUT", "api/Guilds/reset")).toEqual({ ok: true, data: ["1"] });
    });

    it("returns the code of a 409", async () => {
        fetchMock.mockResolvedValue(new Response("limit", { status: 409 }));

        const result = await sendToApi("POST", "api/Filters");

        expect(result).toMatchObject({ ok: false, code: "limit" });
        expect(result).toHaveProperty("message", expect.stringContaining("20"));
    });

    it("uses the text of the caller", async () => {
        fetchMock.mockResolvedValue(new Response("duplicate", { status: 409 }));

        const result = await sendToApi("POST", "api/Filters", { messages: { duplicate: "You have this filter" } });

        expect(result).toEqual({ ok: false, code: "duplicate", message: "You have this filter" });
    });

    it("has a text for a changed role management", async () => {
        fetchMock.mockResolvedValue(new Response('"roleManagement"', { status: 409 }));

        expect(await sendToApi("POST", "api/Settings")).toEqual({
            ok: false,
            code: "roleManagement",
            message: "The role management setting has just been changed, please reload and try again"
        });
    });

    it("has no code for a 5xx, its text is no code of the api", async () => {
        fetchMock.mockResolvedValue(new Response("System.Exception: ...", { status: 500 }));

        expect(await sendToApi("POST", "api/Settings")).toEqual({ ok: false, code: null, message: unreachable });
    });

    it("has no code for a validation object", async () => {
        fetchMock.mockResolvedValue(Response.json({ errors: {} }, { status: 400 }));

        const result = await sendToApi("POST", "api/Filters");

        expect(result).toEqual({ ok: false, code: null, message: "Something went wrong, please try again" });
    });

    it("says greg is missing on 404", async () => {
        fetchMock.mockResolvedValue(Response.json({ status: 404 }, { status: 404 }));

        expect(await sendToApi("POST", "api/Settings")).toMatchObject({ message: "Greg isnt on this server" });
    });

    it.each([
        () => Promise.resolve(new Response("oops", { status: 500 })),
        () => Promise.resolve(new Response("<html>", { status: 200 })),
        () => Promise.reject(new TypeError("fetch failed"))
    ])("does not throw if the api fails", async respond => {
        fetchMock.mockImplementation(respond);

        expect(await sendToApi("DELETE", "api/Filters")).toMatchObject({ ok: false, message: unreachable });
    });
});

describe("readErrorCode", () => {
    it.each([
        ["limit", "limit"],
        ['"duplicate"', "duplicate"],
        ['{"errors":{}}', null],
        ["", null]
    ])("reads %j", async (body, code) => {
        expect(await readErrorCode(new Response(body))).toBe(code);
    });
});
