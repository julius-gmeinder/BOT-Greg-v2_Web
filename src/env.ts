import { defineEnvVars } from "@sveltejs/kit/env";
import { building } from "$app/env";

// sveltekit checks these when the app starts, a missing variable stops the start and gets named.
// The build runs without them, docker builds have no secrets
function required(check?: (value: string) => string | null) {
    return (value: string | undefined): string => {
        if (building) {
            return value ?? "";
        }

        if (!value) {
            throw new Error("is missing, see .env.example");
        }

        const problem = check?.(value);

        if (problem) {
            throw new Error(problem);
        }

        return value;
    };
}

function checkUrl(value: string): string | null {
    return URL.canParse(value) ? null : "has to be a url";
}

function checkSecret(value: string): string | null {
    return Buffer.from(value, "base64").length === 32 ? null : "has to be 32 random bytes in base64";
}

export const variables = defineEnvVars({
    DISCORD_CLIENT_ID: { schema: required() },
    DISCORD_CLIENT_SECRET: { schema: required() },
    DISCORD_TOKEN: { schema: required() },
    API_BASE: { schema: required(checkUrl) },
    SESSION_SECRET: { schema: required(checkSecret) },
    ORIGIN: { schema: required(checkUrl) }
});
