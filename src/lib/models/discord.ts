export type UserGuild = {
    id: string;
    name: string;
    // hash of the icon, not a url
    icon: string | null;
    isAdmin: boolean;
};

export type Channel = {
    id: string;
    name: string;
    // greg can view the channel and send messages in it
    canSend: boolean;
};

export type Role = {
    id: string;
    name: string;
    // 0 = no color
    color: number;
    position: number;
    permissions: string;
    isBooster: boolean;
};

export type Member = {
    userId: string;
    roleIds: string[];
};
