const format = new Intl.RelativeTimeFormat("en");

// "in 35 minutes", "in 2 hours". Only for the near future, what already passed is "now"
export function formatTimeUntil(iso: string, now: number): string {
    const minutes = Math.round((Date.parse(iso) - now) / 60_000);

    if (minutes < 1) {
        return "now";
    }

    return minutes < 60 ? format.format(minutes, "minute") : format.format(Math.round(minutes / 60), "hour");
}
