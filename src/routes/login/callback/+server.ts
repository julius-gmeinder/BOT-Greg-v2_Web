import { timingSafeEqual } from "node:crypto";
import { error, redirect } from "@sveltejs/kit";
import { dev } from "$app/env";
import type { Session } from "#lib/models/index.ts";
import { exchangeCode, getUser } from "#lib/server/discord/oauth.ts";
import logger from "#lib/server/logger.ts";
import { setSessionCookie } from "#lib/server/session.ts";
import { validateReturnTo } from "#lib/server/validators/return-to.ts";
import { getRedirectUri } from "../redirect-uri.ts";
import { type LoginState, STATE_COOKIE } from "../state.ts";
import type { RequestHandler } from "./$types";

const maxSessionMs = 7 * 24 * 60 * 60 * 1000;

export const GET: RequestHandler = async ({ cookies, url }) => {
    const login = readState(cookies.get(STATE_COOKIE));

    // a state is only good for one try
    cookies.delete(STATE_COOKIE, { path: "/", httpOnly: true, sameSite: "lax", secure: !dev });

    if (!login || !isSameState(url.searchParams.get("state"), login.state)) {
        error(400, "This login link expired or is not valid. Please log in again.");
    }

    const discordError = url.searchParams.get("error");

    // cancelled at discord
    if (discordError === "access_denied") {
        redirect(303, "/");
    }

    const code = url.searchParams.get("code");

    if (discordError !== null || !code) {
        logger.warn("login", "discord sent the user back without a code", { category: "LoginFailed" });
        unreachable();
    }

    setSessionCookie(cookies, await createSession(code));

    redirect(303, validateReturnTo(login.returnTo));
};

async function createSession(code: string): Promise<Session> {
    try {
        const token = await exchangeCode(code, getRedirectUri());
        const user = await getUser(token.accessToken);

        return {
            userId: user.id,
            username: user.username,
            name: user.name,
            avatar: user.avatar,
            accessToken: token.accessToken,
            expiresAt: Math.min(token.expiresAt, Date.now() + maxSessionMs)
        };
    } catch (err) {
        logger.error("login", "unable to log a user in", err, { category: "LoginFailed" });
        unreachable();
    }
}

function unreachable(): never {
    error(502, "Discord isnt reachable right now, please try again in a moment");
}

function readState(value: string | undefined): LoginState | null {
    if (!value) {
        return null;
    }

    try {
        const login = JSON.parse(value) as Partial<LoginState> | null;

        if (typeof login?.state !== "string" || !login.state || typeof login.returnTo !== "string") {
            return null;
        }

        return { state: login.state, returnTo: login.returnTo };
    } catch {
        return null;
    }
}

function isSameState(received: string | null, expected: string): boolean {
    const a = Buffer.from(received ?? "");
    const b = Buffer.from(expected);

    // timingSafeEqual throws on different lengths, the length is no secret
    return a.length === b.length && timingSafeEqual(a, b);
}
