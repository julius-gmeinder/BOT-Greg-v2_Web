import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LogEntry } from "#lib/models/index.ts";

const addLogs = vi.hoisted(() => vi.fn<(logs: LogEntry[]) => Promise<number>>());
vi.mock("./api/logs.ts", () => ({ addLogs }));

// the queue is part of the module, so every test gets a new one
async function loadLogger() {
    vi.resetModules();

    return (await import("./logger.ts")).default;
}

function sentMessages(call: number) {
    return addLogs.mock.calls[call][0].map(log => log.message);
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "log").mockImplementation(() => {});
    addLogs.mockResolvedValue(202);
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    addLogs.mockReset();
});

describe("logs for the database", () => {
    it("are sent together", async () => {
        const logger = await loadLogger();
        logger.info("a", "first");
        logger.error(["a", "b"], "second", "reason", { category: "RoleFailed", guildId: "1" });
        await vi.advanceTimersByTimeAsync(5_000);

        expect(addLogs).toHaveBeenCalledOnce();
        expect(addLogs.mock.calls[0][0]).toMatchObject([
            { severity: "Info", category: "Misc", tags: ["a"], message: "first", guildDiscordId: null },
            { severity: "Error", category: "RoleFailed", tags: ["a", "b"], exception: "reason", guildDiscordId: "1" }
        ]);
    });

    it("can be turned off", async () => {
        const logger = await loadLogger();
        logger.warn("a", "only console", { toDatabase: false });
        await vi.advanceTimersByTimeAsync(5_000);

        expect(console.log).toHaveBeenCalledOnce();
        expect(addLogs).not.toHaveBeenCalled();
    });

    it("are kept in order while the api is down, without logging that to the api", async () => {
        const logger = await loadLogger();
        addLogs.mockRejectedValueOnce(new TypeError("fetch failed")).mockResolvedValueOnce(503);
        logger.info("a", "first");
        await vi.advanceTimersByTimeAsync(5_000);
        logger.info("a", "second");
        await vi.advanceTimersByTimeAsync(60_000);

        expect(addLogs).toHaveBeenCalledTimes(3);
        expect(sentMessages(2)).toEqual(["first", "second"]);
    });

    it("are dropped if the api rejects them", async () => {
        const logger = await loadLogger();
        addLogs.mockResolvedValueOnce(400);
        logger.info("a", "first");
        await vi.advanceTimersByTimeAsync(60_000);

        expect(addLogs).toHaveBeenCalledOnce();
    });
});
