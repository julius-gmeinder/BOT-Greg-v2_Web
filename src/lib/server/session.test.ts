import { createCipheriv, randomBytes } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "#lib/models/index.ts";
import { decryptSession, encryptSession } from "./session.ts";

const secrets = vi.hoisted(() => ({
    first: Buffer.alloc(32, 1).toString("base64"),
    second: Buffer.alloc(32, 2).toString("base64"),
    current: ""
}));

vi.mock("$app/env/private", () => ({
    get SESSION_SECRET() {
        return secrets.current;
    }
}));

beforeEach(() => {
    secrets.current = secrets.first;
});

function createSession(changes: Partial<Session> = {}): Session {
    return {
        userId: "123456789012345678",
        username: "joerg",
        name: "Jörg 🎯",
        avatar: null,
        accessToken: "access-token",
        expiresAt: Date.now() + 60_000,
        ...changes
    };
}

// a correctly encrypted value with any payload
function encryptRaw(payload: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", Buffer.from(secrets.first, "base64"), iv);
    const data = Buffer.concat([cipher.update(payload, "utf8"), cipher.final()]);

    return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

describe("encryptSession / decryptSession", () => {
    it("returns the same session", () => {
        const session = createSession({ avatar: "abc" });

        expect(decryptSession(encryptSession(session))).toEqual(session);
    });

    it("uses a new iv every time and hides the content", () => {
        const session = createSession();
        const first = encryptSession(session);

        expect(first).not.toBe(encryptSession(session));
        expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
        expect(Buffer.from(first, "base64url").toString()).not.toContain("access-token");
    });

    it("rejects a changed value, wherever it was changed", () => {
        const bytes = Buffer.from(encryptSession(createSession()), "base64url");

        // iv, auth tag, data
        for (const index of [0, 12, bytes.length - 1]) {
            const changed = Buffer.from(bytes);
            changed[index] ^= 1;

            expect(decryptSession(changed.toString("base64url"))).toBeNull();
        }
    });

    it("rejects a value of another secret", () => {
        const value = encryptSession(createSession());
        secrets.current = secrets.second;

        expect(decryptSession(value)).toBeNull();
    });

    it.each(["", "a", "garbage", "!!!§§§", "A".repeat(200)])("rejects %j", value => {
        expect(decryptSession(value)).toBeNull();
    });

    it("rejects a shortened value", () => {
        const value = encryptSession(createSession());

        expect(decryptSession(value.slice(0, 30))).toBeNull();
    });

    it("rejects an expired session", () => {
        expect(decryptSession(encryptSession(createSession({ expiresAt: Date.now() - 1 })))).toBeNull();
    });

    it.each([
        "not json",
        "null",
        "[]",
        '"text"',
        "{}",
        JSON.stringify({ ...createSession(), userId: 1 }),
        JSON.stringify({ ...createSession(), avatar: undefined }),
        JSON.stringify({ ...createSession(), accessToken: null }),
        JSON.stringify({ ...createSession(), expiresAt: "9999999999999" })
    ])("rejects a payload of the wrong shape: %s", payload => {
        expect(decryptSession(encryptRaw(payload))).toBeNull();
    });
});
