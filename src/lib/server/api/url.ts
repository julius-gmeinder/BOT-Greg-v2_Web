// the base may or may not end with a slash
export function buildUrl(base: string, path: string, query?: Record<string, string>): string {
    const url = `${base.replace(/\/+$/, "")}/${path}`;

    return query ? `${url}?${new URLSearchParams(query).toString()}` : url;
}
