import { describe, expect, it } from "vitest";

import { validateReturnTo } from "./return-to.ts";

describe("validateReturnTo", () => {
    it.each(["/configuration", "/configuration/1/alerts", "/configuration/1/filters?page=2"])("keeps %j", (value) => {
        expect(validateReturnTo(value)).toBe(value);
    });

    it.each([
        "https://evil.com",
        "//evil.com",
        "/\\evil.com",
        "/\t/evil.com",
        "/\n/evil.com",
        "/..//evil.com",
        "evil.com",
        "javascript:alert(1)",
        "",
        null,
        // would loop
        "/login",
        "/logout",
        "/login/callback?code=1",
        "/login?returnTo=%2Fconfiguration",
        "/./login",
    ])("falls back for %j", (value) => {
        expect(validateReturnTo(value)).toBe("/configuration");
    });
});
