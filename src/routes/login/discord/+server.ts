import { randomBytes } from "node:crypto";
import { redirect } from "@sveltejs/kit";
import { dev } from "$app/env";
import { buildLoginUrl } from "#lib/server/discord/oauth.ts";
import { validateReturnTo } from "#lib/server/validators/return-to.ts";
import { getRedirectUri } from "../redirect-uri.ts";
import { type LoginState, STATE_COOKIE } from "../state.ts";
import type { RequestHandler } from "./$types";

export const GET: RequestHandler = ({ cookies, locals, url }) => {
    const returnTo = validateReturnTo(url.searchParams.get("returnTo"));

    if (locals.session) {
        redirect(302, returnTo);
    }

    const login: LoginState = { state: randomBytes(32).toString("base64url"), returnTo };

    cookies.set(STATE_COOKIE, JSON.stringify(login), {
        path: "/",
        httpOnly: true,
        // lax: the cookie has to come along when discord sends the user back
        sameSite: "lax",
        secure: !dev,
        maxAge: 10 * 60
    });

    redirect(302, buildLoginUrl(login.state, getRedirectUri()), { external: true });
};
