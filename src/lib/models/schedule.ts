export type ScheduleMatch = {
    // null = not known yet (TBD), greg never alerts these
    teamX: string | null;
    teamY: string | null;
    event: string;
    // iso, utc
    startsAt: string;
    isLive: boolean;
};

export type PreviewMatch = { teamX: string; teamY: string; event: string; startsAt: string };

// what the filters of a server let through
export type MatchPreview = {
    next: PreviewMatch | null;
    live: PreviewMatch | null;
    // upcoming matches in the next 24 hours
    count: number;
};
