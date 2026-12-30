import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import type { Cookies } from "@sveltejs/kit";
import { dev } from "$app/env";
import { SESSION_SECRET } from "$app/env/private";
import type { Session } from "#lib/models/index.ts";

export const SESSION_COOKIE = "session";

const algorithm = "aes-256-gcm";
const ivLength = 12;
const tagLength = 16;

function getKey(): Buffer {
    return Buffer.from(SESSION_SECRET, "base64");
}

// iv + auth tag + encrypted json
export function encryptSession(session: Session): string {
    const iv = randomBytes(ivLength);
    const cipher = createCipheriv(algorithm, getKey(), iv, { authTagLength: tagLength });
    const data = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);

    return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

// null = not a valid session anymore, never throws: the value comes from the browser
export function decryptSession(value: string): Session | null {
    try {
        const bytes = Buffer.from(value, "base64url");
        const iv = bytes.subarray(0, ivLength);
        const tag = bytes.subarray(ivLength, ivLength + tagLength);
        const decipher = createDecipheriv(algorithm, getKey(), iv, { authTagLength: tagLength });
        decipher.setAuthTag(tag);

        const data = Buffer.concat([decipher.update(bytes.subarray(ivLength + tagLength)), decipher.final()]);
        const session: unknown = JSON.parse(data.toString("utf8"));

        if (!isSession(session) || session.expiresAt <= Date.now()) {
            return null;
        }

        return session;
    } catch {
        return null;
    }
}

// a cookie of an older version of the app decrypts fine, but can have other fields
function isSession(value: unknown): value is Session {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const session = value as Partial<Record<keyof Session, unknown>>;

    return (
        typeof session.userId === "string" &&
        typeof session.username === "string" &&
        typeof session.name === "string" &&
        (typeof session.avatar === "string" || session.avatar === null) &&
        typeof session.accessToken === "string" &&
        typeof session.expiresAt === "number"
    );
}

export function setSessionCookie(cookies: Cookies, session: Session): void {
    cookies.set(SESSION_COOKIE, encryptSession(session), {
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: !dev,
        maxAge: Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000))
    });
}

export function deleteSessionCookie(cookies: Cookies): void {
    cookies.delete(SESSION_COOKIE, { path: "/", httpOnly: true, sameSite: "lax", secure: !dev });
}
