/*
 * Logger of the web app, same as in the bot, writes the same format as the api (Utils/Logging.cs):
 * 21:05:01 INF [alerts] [matches] sent 2 match alerts (took 153.20ms)
 *
 * logger.info("guilds", "syncing guilds with database");
 * logger.warn("stream", "no heartbeat for 75 seconds, trying to reconnect");
 * logger.error(["alerts", "matches"], "unable to send the alert", err);
 *
 * Every log is also sent to the api, which saves it in the database. The options say more about that log:
 * logger.error("roles", "unable to create the role", err, { category: "RoleFailed", guildId });
 * logger.warn("logs", "unable to send the logs", { toDatabase: false });
 *
 * Colors are used when the output is a terminal. LOG_COLORS=true / LOG_COLORS=false forces them on / off
 * (docker logs are not a terminal, so the Dockerfile turns them on).
 */
import type { LogCategory, LogEntry, LogSeverity } from "#lib/models/index.ts";
import { addLogs } from "./api/logs.ts";
import { formatLog, getErrorText, type LogLevel } from "./log-format.ts";

type LogOptions = {
    // false = only written to the console
    toDatabase?: boolean;
    // what happened, for logs that get evaluated later
    category?: LogCategory;
    // the server the log belongs to
    guildId?: string;
};

const severities: Record<LogLevel, LogSeverity> = {
    info: "Info",
    warn: "Warning",
    error: "Error"
};

function info(tags: string | string[], message: string, options?: LogOptions): void {
    write("info", tags, message, undefined, options);
}

function warn(tags: string | string[], message: string, options?: LogOptions): void {
    write("warn", tags, message, undefined, options);
}

// err is optional, its stack trace is written below the message
function error(tags: string | string[], message: string, err?: unknown, options?: LogOptions): void {
    write("error", tags, message, err, options);
}

function write(
    level: LogLevel,
    tags: string | string[],
    message: string,
    err: unknown,
    options: LogOptions = {}
): void {
    const tagList = Array.isArray(tags) ? tags : [tags];

    console.log(formatLog(level, tagList, message, err));

    if (options.toDatabase === false) {
        return;
    }

    queueLog({
        timestamp: new Date().toISOString(),
        severity: severities[level],
        category: options.category ?? "Misc",
        tags: tagList,
        message,
        exception: err === undefined ? null : getErrorText(err),
        guildDiscordId: options.guildId ?? null
    });
}

const sendInterval = 5_000;
const retryInterval = 30_000;
const maxLogsPerRequest = 100;

// the oldest logs are dropped if the api is gone for too long
const maxQueuedLogs = 1000;

let queuedLogs: LogEntry[] = [];
let sendTimer: NodeJS.Timeout | undefined;
let isApiReachable = true;

function queueLog(log: LogEntry): void {
    queuedLogs.push(log);
    queuedLogs = queuedLogs.slice(-maxQueuedLogs);
    scheduleSend(sendInterval);
}

function scheduleSend(delay: number): void {
    // unref: waiting logs do not keep the app alive
    sendTimer ??= setTimeout(() => void sendQueuedLogs(), delay).unref();
}

// the logs about sending logs only go to the console, otherwise every failed try would add another log to send
async function sendQueuedLogs(): Promise<void> {
    const batch = queuedLogs.splice(0, maxLogsPerRequest);
    let delay = sendInterval;

    try {
        const status = await addLogs(batch);

        if (status >= 500 || status === 408 || status === 429) {
            throw new Error(`the api answered ${status}`);
        }

        // trying again would not change that
        if (status >= 400) {
            error("logs", `the api rejected ${batch.length} logs (status ${status})`, undefined, { toDatabase: false });
        }

        isApiReachable = true;
    } catch (err) {
        queuedLogs = [...batch, ...queuedLogs].slice(-maxQueuedLogs);
        delay = retryInterval;

        // only once, not with every try
        if (isApiReachable) {
            warn(
                "logs",
                `unable to send the logs to the api, trying again every ${retryInterval / 1000} seconds. ${String(err)}`,
                { toDatabase: false }
            );
        }

        isApiReachable = false;
    }

    sendTimer = undefined;

    if (queuedLogs.length > 0) {
        scheduleSend(delay);
    }
}

export default {
    info,
    warn,
    error
};
