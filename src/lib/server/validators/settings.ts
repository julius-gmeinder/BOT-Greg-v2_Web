import type { GuildSettings } from "#lib/models/index.ts";
import { settingInfos } from "#lib/utils/settings.ts";

// the form only holds the changed settings, the others are taken from the api when saving
export function validateSettings(form: FormData): Partial<GuildSettings> | string {
    const changes: Partial<GuildSettings> = {};

    for (const { key } of settingInfos) {
        const value = form.get(key);

        if (value === null) {
            continue;
        }

        if (value !== "true" && value !== "false") {
            return "Some settings are invalid, please reload the page";
        }

        changes[key] = value === "true";
    }

    return changes;
}
