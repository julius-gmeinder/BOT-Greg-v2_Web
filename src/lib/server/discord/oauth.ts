import { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } from "$app/env/private";
import logger from "#lib/server/logger.ts";

const apiUrl = "https://discord.com/api/v10";
const timeoutMs = 10_000;

export function buildLoginUrl(state: string, redirectUri: string): string {
    const params = new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        response_type: "code",
        scope: "identify guilds",
        redirect_uri: redirectUri,
        state
    });

    return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCode(
    code: string,
    redirectUri: string
): Promise<{ accessToken: string; expiresAt: number }> {
    const res = await postForm("/oauth2/token", { grant_type: "authorization_code", code, redirect_uri: redirectUri });

    if (!res.ok) {
        throw new Error(`discord answered the code exchange with ${res.status}`);
    }

    const body = (await res.json()) as { access_token?: unknown; expires_in?: unknown };

    if (typeof body.access_token !== "string" || typeof body.expires_in !== "number") {
        throw new Error("discord answered the code exchange without a token");
    }

    return { accessToken: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
}

// never throws, a logout has to work while discord is down
export async function revokeToken(token: string): Promise<void> {
    try {
        const res = await postForm("/oauth2/token/revoke", { token, token_type_hint: "access_token" });

        if (!res.ok) {
            logger.warn("login", `unable to revoke a token, discord answered with ${res.status}`, {
                category: "RequestFailed"
            });
        }
    } catch (err) {
        logger.error("login", "unable to revoke a token", err, { category: "RequestFailed" });
    }
}

export async function getUser(
    token: string
): Promise<{ id: string; username: string; name: string; avatar: string | null }> {
    const res = await fetch(`${apiUrl}/users/@me`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(timeoutMs)
    });

    if (!res.ok) {
        throw new Error(`discord answered the user request with ${res.status}`);
    }

    const user = (await res.json()) as {
        id?: unknown;
        username?: unknown;
        global_name?: unknown;
        avatar?: unknown;
    };

    if (typeof user.id !== "string" || typeof user.username !== "string") {
        throw new Error("discord answered the user request without a user");
    }

    return {
        id: user.id,
        username: user.username,
        name: typeof user.global_name === "string" ? user.global_name : user.username,
        avatar: typeof user.avatar === "string" ? user.avatar : null
    };
}

function postForm(path: string, fields: Record<string, string>): Promise<Response> {
    return fetch(`${apiUrl}${path}`, {
        method: "POST",
        // URLSearchParams sets the form-urlencoded content type
        body: new URLSearchParams({
            ...fields,
            client_id: DISCORD_CLIENT_ID,
            client_secret: DISCORD_CLIENT_SECRET
        }),
        signal: AbortSignal.timeout(timeoutMs)
    });
}
