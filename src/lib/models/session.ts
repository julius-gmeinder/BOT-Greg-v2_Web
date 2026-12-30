export type Session = {
    userId: string;
    // unique, unlike the name that is shown. Saved in the audit log of a server
    username: string;
    name: string;
    // hash of the avatar, not a url
    avatar: string | null;
    accessToken: string;
    // unix time in ms
    expiresAt: number;
};

// the part of the session the browser is allowed to see
export type Profile = {
    name: string;
    avatarUrl: string;
};

export type Theme = "light" | "dark" | "system";
