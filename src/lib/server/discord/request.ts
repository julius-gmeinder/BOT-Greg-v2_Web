import { error } from "@sveltejs/kit";
import { DISCORD_TOKEN } from "$app/env/private";
import logger from "#lib/server/logger.ts";

const baseUrl = "https://discord.com/api/v10";
const timeout = 10_000;
// waiting longer would leave the page hanging
const maxRetryAfter = 5;

const discordUnreachable = "Discord isnt reachable right now, please try again in a moment";

// ids from urls and forms end up in request paths, "../" must not get there
export function pathId(id: string): string {
    if (!/^\d{1,22}$/.test(id)) {
        throw new Error("invalid discord id");
    }

    return encodeURIComponent(id);
}

export function botRequest(method: string, path: string, body?: unknown): Promise<Response> {
    return request(method, path, `Bot ${DISCORD_TOKEN}`, body);
}

export function userRequest(accessToken: string, path: string): Promise<Response> {
    return request("GET", path, `Bearer ${accessToken}`);
}

// a failed read of something on a server, shown on the error page
export async function readGuildData<T>(path: string): Promise<T> {
    let res: Response;
    let data: T;

    try {
        res = await botRequest("GET", path);
    } catch (err) {
        return fail(`GET ${path} failed`, err);
    }

    if (res.status === 403 || res.status === 404) {
        error(404, "Greg isnt on this server", { code: "gregMissing" });
    }

    if (!res.ok) {
        return fail(`GET ${path} answered ${res.status}`);
    }

    try {
        data = (await res.json()) as T;
    } catch (err) {
        return fail(`GET ${path} sent no json`, err);
    }

    return data;
}

export function fail(message: string, err?: unknown): never {
    logger.error("discord", message, err, { category: "RequestFailed" });
    error(502, discordUnreachable);
}

async function request(method: string, path: string, authorization: string, body?: unknown): Promise<Response> {
    const res = await send(method, path, authorization, body);

    if (res.status !== 429) {
        return res;
    }

    const retryAfter = await readRetryAfter(res);

    if (retryAfter === null || retryAfter > maxRetryAfter) {
        logger.warn("discord", `${method} ${path} is rate limited, not retrying`, { category: "RequestFailed" });

        return res;
    }

    logger.warn("discord", `${method} ${path} is rate limited, retrying in ${retryAfter}s`, {
        category: "RequestFailed"
    });
    await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));

    return send(method, path, authorization, body);
}

async function send(method: string, path: string, authorization: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = { Authorization: authorization };

    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    try {
        return await fetch(baseUrl + path, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal: AbortSignal.timeout(timeout)
        });
    } catch {
        // the original error is dropped on purpose, it must never carry the token into the logs
        throw new Error(`discord request failed: ${method} ${path}`);
    }
}

// reads a copy, the caller may still want the body
async function readRetryAfter(res: Response): Promise<number | null> {
    try {
        const data = (await res.clone().json()) as { retry_after?: unknown };

        return typeof data.retry_after === "number" ? data.retry_after : null;
    } catch {
        return null;
    }
}
