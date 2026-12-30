import { DISCORD_CLIENT_ID } from "$app/env/private";
import type { Member, Session, UserGuild } from "#lib/models/index.ts";
import { isAdmin } from "./permissions.ts";
import { fail, pathId, readGuildData, userRequest } from "./request.ts";

const cacheDuration = 60_000;

type CacheEntry = {
    accessToken: string;
    expiresAt: number;
    guilds: Promise<UserGuild[] | null>;
};

type ApiGuild = { id: string; name: string; icon: string | null; owner: boolean; permissions: string };

const cache = new Map<string, CacheEntry>();

// null = the token is not valid anymore
export function getUserGuilds(session: Session): Promise<UserGuild[] | null> {
    removeExpired();

    const cached = cache.get(session.userId);

    // a new token must not get the answer of the old one, which might be revoked
    if (cached && cached.accessToken === session.accessToken) {
        return cached.guilds;
    }

    const entry: CacheEntry = {
        accessToken: session.accessToken,
        // not expiring while the request is still running
        expiresAt: Infinity,
        guilds: loadUserGuilds(session.accessToken)
    };
    cache.set(session.userId, entry);

    const forget = () => {
        if (cache.get(session.userId) === entry) {
            cache.delete(session.userId);
        }
    };

    entry.guilds.then(guilds => {
        if (guilds === null) {
            forget();
        } else {
            entry.expiresAt = Date.now() + cacheDuration;
        }
    }, forget);

    return entry.guilds;
}

export function forgetUserGuilds(userId: string): void {
    cache.delete(userId);
}

export async function getGregMember(guildId: string): Promise<Member> {
    const path = `/guilds/${pathId(guildId)}/members/${pathId(DISCORD_CLIENT_ID)}`;
    const member = await readGuildData<{ user: { id: string }; roles: string[] }>(path);

    return { userId: member.user.id, roleIds: member.roles };
}

function removeExpired(): void {
    const now = Date.now();

    for (const [userId, entry] of cache) {
        if (entry.expiresAt <= now) {
            cache.delete(userId);
        }
    }
}

async function loadUserGuilds(accessToken: string): Promise<UserGuild[] | null> {
    let res: Response;
    let guilds: ApiGuild[];

    try {
        res = await userRequest(accessToken, "/users/@me/guilds");
    } catch (err) {
        return fail("unable to load the servers of a user", err);
    }

    if (res.status === 401) {
        return null;
    }

    if (!res.ok) {
        return fail(`loading the servers of a user answered ${res.status}`);
    }

    try {
        guilds = (await res.json()) as ApiGuild[];
    } catch (err) {
        return fail("the servers of a user are no json", err);
    }

    return guilds.map(guild => ({ id: guild.id, name: guild.name, icon: guild.icon, isAdmin: isAdmin(guild) }));
}
