import { API_BASE } from "$app/env/private";
import type { LogEntry } from "#lib/models/index.ts";
import { buildUrl } from "./url.ts";

const timeout = 10_000;

// only used by the logger. Not sendToApi, that logs its own errors and would never stop while the api is down
export async function addLogs(logs: LogEntry[]): Promise<number> {
    const res = await fetch(buildUrl(API_BASE, "api/Logs"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "Web", logs }),
        signal: AbortSignal.timeout(timeout)
    });

    return res.status;
}
