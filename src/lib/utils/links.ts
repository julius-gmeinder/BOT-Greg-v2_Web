export const communityUrl = "https://discord.gg/xBh6jbNjvT";
export const topggUrl = "https://top.gg/bot/1290620623470465034";
export const twitterUrl = "https://x.com/bot_greg_app";
export const liquipediaUrl = "https://liquipedia.net/counterstrike/";
export const vrsUrl = "https://github.com/ValveSoftware/counter-strike_regional_standings";
export const repositoryUrls = {
    bot: "https://github.com/julius-gmeinder/BOT-Greg-v2",
    api: "https://github.com/julius-gmeinder/BOT-Greg-v2_API",
    web: "https://github.com/julius-gmeinder/BOT-Greg-v2_Web"
};

const cdnUrl = "https://cdn.discordapp.com";

// with a guildId discord preselects that server
export function buildInviteUrl(clientId: string, guildId?: string): string {
    const params = new URLSearchParams({ client_id: clientId });

    if (guildId) {
        params.set("guild_id", guildId);
        params.set("disable_guild_select", "true");
    }

    return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

export function buildGuildIconUrl(guildId: string, icon: string | null): string | null {
    return icon ? `${cdnUrl}/icons/${guildId}/${icon}.png?size=128` : null;
}

export function buildAvatarUrl(userId: string, avatar: string | null): string {
    if (avatar) {
        return `${cdnUrl}/avatars/${userId}/${avatar}.png?size=64`;
    }

    // the same default avatar discord shows
    return `${cdnUrl}/embed/avatars/${Number((BigInt(userId) >> 22n) % 6n)}.png`;
}
