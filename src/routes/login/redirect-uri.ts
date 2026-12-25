import { ORIGIN } from "$app/env/private";

// has to be the same in both steps and registered in the discord developer portal
export function getRedirectUri(): string {
    return `${ORIGIN.replace(/\/+$/, "")}/login/callback`;
}
