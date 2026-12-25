import type { Channel } from "#lib/models/index.ts";
import { getGregMember } from "./guilds.ts";
import { canSendIn, type ChannelPermissions } from "./permissions.ts";
import { pathId, readGuildData } from "./request.ts";
import { getRoles } from "./roles.ts";

const textChannel = 0;
const category = 4;

type ApiChannel = ChannelPermissions & {
    id: string;
    name: string;
    type: number;
    position: number;
    parent_id?: string | null;
};

export async function getTextChannels(guildId: string): Promise<Channel[]> {
    const [channels, roles, member] = await Promise.all([
        readGuildData<ApiChannel[]>(`/guilds/${pathId(guildId)}/channels`),
        getRoles(guildId),
        getGregMember(guildId),
    ]);

    return sortLikeDiscord(channels).map((channel) => ({
        id: channel.id,
        name: channel.name,
        canSend: canSendIn(channel, member, roles, guildId),
    }));
}

// uncategorized channels on top, then category by category
function sortLikeDiscord(channels: ApiChannel[]): ApiChannel[] {
    const categories = channels.filter((channel) => channel.type === category).sort(byPosition);
    const groupOf = (channel: ApiChannel) => categories.findIndex((entry) => entry.id === channel.parent_id);

    return channels
        .filter((channel) => channel.type === textChannel)
        .sort((a, b) => groupOf(a) - groupOf(b) || byPosition(a, b));
}

// discord puts the older channel first if the positions are equal
function byPosition(a: ApiChannel, b: ApiChannel): number {
    return a.position - b.position || Number(BigInt(a.id) - BigInt(b.id));
}
