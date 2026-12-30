// same values as in the api (Models/Enums/LogSeverity.cs, LogCategory.cs)
export type LogSeverity = "Info" | "Warning" | "Error";

export type LogCategory =
    | "Misc"
    | "Lifecycle"
    | "CommandUsed"
    | "CommandFailed"
    | "ConfigChanged"
    | "AlertSent"
    | "AlertFailed"
    | "GuildJoined"
    | "GuildLeft"
    | "GuildsSynced"
    | "RoleFailed"
    | "StreamConnection"
    | "RequestFailed"
    | "DataFetchFailed"
    | "LoginFailed";

export type LogEntry = {
    timestamp: string;
    severity: LogSeverity;
    category: LogCategory;
    tags: string[];
    message: string;
    exception: string | null;
    guildDiscordId: string | null;
};
