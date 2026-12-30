const fallback = "/configuration";

// only used to resolve paths, never requested
const base = "http://internal.invalid";

// returnTo comes from the url, everything but an own page would be an open redirect
export function validateReturnTo(value: string | null): string {
    // browsers treat \ like / and drop tabs and newlines, "/\t/evil.com" would become "//evil.com"
    if (!value?.startsWith("/") || /[\\\p{Cc}]/u.test(value)) {
        return fallback;
    }

    const url = new URL(value, base);

    // "/..//evil.com" stays on the own origin, but its path starts with //
    if (url.origin !== base || url.pathname.startsWith("//")) {
        return fallback;
    }

    // would loop
    if (/^\/(login|logout)(\/|$)/.test(url.pathname)) {
        return fallback;
    }

    return url.pathname + url.search + url.hash;
}
