import { error } from "@sveltejs/kit";
import { API_BASE } from "$app/env/private";
import { getRequestEvent } from "$app/server";
import type { ApiResult } from "#lib/models/index.ts";
import logger from "#lib/server/logger.ts";
import { buildUrl } from "./url.ts";

const timeout = 10_000;

const gregMissing = "Greg isnt on this server";
const unreachable = "Greg isnt reachable right now, please try again in a moment";
const generic = "Something went wrong, please try again";

const codeMessages: Record<string, string> = {
    limit: "You reached the maximum of 20",
    duplicate: "This already exists",
    roleManagement: "The role management setting has just been changed, please reload and try again",
    alertRoleRequired: "Greg needs an alert role for this, please reload and try again",
    filterRoles: "Your filters have just been changed, please reload and try again",
    roleRequired: "Role management has just been turned on, please reload and try again"
};

// some codes mean different things per endpoint, the caller can say it more precisely
type ErrorMessages = Partial<Record<"limit" | "duplicate" | "notFound", string>>;

type SendOptions = {
    query?: Record<string, string>;
    body?: unknown;
    messages?: ErrorMessages;
};

export async function getFromApi<T>(path: string, query?: Record<string, string>): Promise<T> {
    let status = 0;

    try {
        const res = await fetch(buildUrl(API_BASE, path, query), {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(timeout)
        });
        status = res.status;

        if (res.ok) {
            return (await res.json()) as T;
        }

        if (status !== 404) {
            logger.error("api", `GET ${path} answered ${status}`, undefined, { category: "RequestFailed" });
        }
    } catch (err) {
        logger.error("api", `GET ${path} failed`, err, { category: "RequestFailed" });
    }

    if (status === 404) {
        error(404, gregMissing, { code: "gregMissing" });
    }

    error(502, unreachable);
}

// never throws, the result is shown next to the thing the user wanted to change
export async function sendToApi<T = null>(
    method: "POST" | "PUT" | "DELETE",
    path: string,
    options: SendOptions = {}
): Promise<ApiResult<T>> {
    const headers: Record<string, string> = { Accept: "application/json", ...buildAuditLogHeaders() };

    if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    try {
        const res = await fetch(buildUrl(API_BASE, path, options.query), {
            method,
            headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
            signal: AbortSignal.timeout(timeout)
        });

        if (res.status === 204) {
            return { ok: true, data: null as T };
        }

        if (res.ok) {
            return { ok: true, data: (await res.json()) as T };
        }

        // the text of a 5xx is a stack trace or proxy page, no code of the api. null = unclear if the change was saved
        const code = res.status >= 500 ? null : await readErrorCode(res);
        logger.warn("api", `${method} ${path} answered ${res.status}${code ? ` (${code.slice(0, 100)})` : ""}`, {
            category: "RequestFailed"
        });

        return { ok: false, code, message: getMessage(res.status, code, options.messages) };
    } catch (err) {
        logger.error("api", `${method} ${path} failed`, err, { category: "RequestFailed" });

        return { ok: false, code: null, message: unreachable };
    }
}

// the api saves who changed what in the audit log of the server. Url encoded, headers can only contain ascii
function buildAuditLogHeaders(): Record<string, string> {
    const { locals, url } = getRequestEvent();
    const { session } = locals;

    if (!session) {
        return { "X-Source": "Web" };
    }

    return {
        "X-Source": "Web",
        "X-User-Discord-Id": session.userId,
        "X-User-Name": encodeURIComponent(session.username),
        "X-Trigger": encodeURIComponent(getTrigger(url))
    };
}

// the page and the action of the form, the counterpart to the commands of the bot: "/filters?/add"
function getTrigger(url: URL): string {
    const page = url.pathname.split("/").at(-1) ?? "";
    const action = [...url.searchParams.keys()].find(key => key.startsWith("/"));

    return action ? `/${page}?${action}` : `/${page}`;
}

// error responses of the api are either a short code ("limit", "duplicate", "roleManagement", ...),
// a validation problem object or empty. Returns the code, or null if there is none
export async function readErrorCode(res: Response): Promise<string | null> {
    const text = await res.text().catch(() => "");

    if (text.length === 0) {
        return null;
    }

    try {
        const data: unknown = JSON.parse(text);

        return typeof data === "string" ? data : null;
    } catch {
        return text;
    }
}

function getMessage(status: number, code: string | null, messages: ErrorMessages = {}): string {
    if (status >= 500) {
        return unreachable;
    }

    if (status === 404) {
        return messages.notFound ?? gregMissing;
    }

    if (code === "limit" || code === "duplicate") {
        return messages[code] ?? codeMessages[code];
    }

    // the body can be any text, "toString" must not find something on the object
    return code !== null && Object.hasOwn(codeMessages, code) ? codeMessages[code] : generic;
}
