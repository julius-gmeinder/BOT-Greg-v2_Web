import type { GuildSettings } from "#lib/models/index.ts";

type SettingInfo = {
    key: keyof GuildSettings;
    title: string;
    enabledDesc: string;
    disabledDesc: string;
};

// texts and order like /settings of the bot
export const settingInfos: SettingInfo[] = [
    {
        key: "alertsPaused",
        title: "Pause alerts",
        enabledDesc: "Alerts are paused, this server does not receive any alerts",
        disabledDesc: "Alerts are sent as usual",
    },
    {
        key: "censorResults",
        title: "Censor results",
        enabledDesc: "The score of result alerts is censored",
        disabledDesc: "Result alerts show the score",
    },
    {
        key: "roleManagement",
        title: "Role management",
        enabledDesc: "Greg has an alert role and a role per filter, which he mentions in his alerts",
        disabledDesc: "Greg does not create any roles and sends his alerts without mentions",
    },
    {
        key: "mentionOnDelays",
        title: "Mention on delays",
        enabledDesc: "Roles are mentioned when a match gets delayed",
        disabledDesc: "Match delays are sent without mentions",
    },
    {
        key: "mentionOnResults",
        title: "Mention on results",
        enabledDesc: "Roles are mentioned for result alerts",
        disabledDesc: "Result alerts are sent without mentions",
    },
];

// these only control mentions, so they have no effect while the role management is disabled
export const mentionSettings: (keyof GuildSettings)[] = ["mentionOnDelays", "mentionOnResults"];
