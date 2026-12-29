export type FilterProps = {
    team: string | null;
    event: string | null;
    // 0 Major, 1 S-Tier, 2 A-Tier, 3 B-Tier, 4 C-Tier. 0 is a real value, so always compare with null
    eventTier: number | null;
    vrsRank: number | null;
    hltvCoverage: boolean | null;
};

export type Filter = FilterProps & {
    id: string;
    nr: number;
    // null if the role management is disabled
    roleDiscordId: string | null;
    // the event is over, so the filter cant match anymore
    eventEnded: boolean;
};

// name is shown (has emojis), value is saved
export type Suggestion = {
    name: string;
    value: string;
};
