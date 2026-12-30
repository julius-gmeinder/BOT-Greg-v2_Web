import { expect, it, vi } from "vitest";
import type { Session } from "#lib/models/index.ts";
import { logChange } from "./change-log.ts";
import logger from "./logger.ts";

vi.mock("./logger.ts", () => ({ default: { info: vi.fn() } }));
vi.mock("./access.ts", () => ({ requireSession: (event: { locals: { session: Session } }) => event.locals.session }));

it("logs who changed what on which server", () => {
    const event = { locals: { session: { userId: "42", username: "jul" } } } as unknown as Parameters<
        typeof logChange
    >[0];

    logChange(event, { id: "1", name: "Test", icon: null, isAdmin: true }, "filters", "filter added");

    expect(logger.info).toHaveBeenCalledWith("filters", "filter added in Test (1) by jul (42)", {
        category: "ConfigChanged",
        guildId: "1"
    });
});
