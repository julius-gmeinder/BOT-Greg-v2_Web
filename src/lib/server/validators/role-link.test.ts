import { describe, expect, it } from "vitest";
import { validateRoleLink } from "./role-link.ts";

function form(fields: Record<string, string>): FormData {
    const data = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        data.set(key, value);
    }

    return data;
}

describe("validateRoleLink", () => {
    it("accepts two role ids", () => {
        const ids = { botRoleId: "1", linkedRoleId: "2" };

        expect(validateRoleLink(form(ids))).toEqual(ids);
    });

    const invalid: Record<string, string>[] = [
        {},
        { botRoleId: "1" },
        { botRoleId: "a", linkedRoleId: "2" },
        { botRoleId: "1", linkedRoleId: "" }
    ];

    it.each(invalid)("rejects %j", fields => {
        expect(typeof validateRoleLink(form(fields))).toBe("string");
    });
});
