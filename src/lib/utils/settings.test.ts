import { describe, expect, it } from "vitest";
import { mentionSettings, settingInfos } from "./settings.ts";

describe("settingInfos", () => {
    it("lists every setting once, without markdown", () => {
        expect(settingInfos.map((info) => info.key).sort()).toEqual([
            "alertsPaused",
            "censorResults",
            "mentionOnDelays",
            "mentionOnResults",
            "roleManagement",
        ]);
        expect(JSON.stringify(settingInfos)).not.toContain("**");
        expect(mentionSettings).toEqual(["mentionOnDelays", "mentionOnResults"]);
    });
});
