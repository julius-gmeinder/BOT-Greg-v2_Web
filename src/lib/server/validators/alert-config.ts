import type { AlertConfigChange } from "#lib/models/index.ts";

export function validateAlertConfig(form: FormData): AlertConfigChange | string {
    const matchChannelId = form.get("matchChannelId") ?? "";
    const resultChannelId = form.get("resultChannelId") ?? "";

    if (!isChannelId(matchChannelId) || !isChannelId(resultChannelId)) {
        return "Please select a channel from the list";
    }

    // empty = alerts are off
    return {
        matchAlertsChannelDiscordId: matchChannelId || null,
        resultAlertsChannelDiscordId: resultChannelId || null
    };
}

function isChannelId(value: FormDataEntryValue): value is string {
    return typeof value === "string" && /^\d{0,22}$/.test(value);
}
