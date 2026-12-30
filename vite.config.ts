import { stripVTControlCharacters } from "node:util";
import icons from "unplugin-icons/vite";
import { createLogger, type LogErrorOptions, type Logger, type LogOptions } from "vite";
import { defineConfig } from "vitest/config";
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { formatLog } from "./src/lib/server/log-format.ts";

export default defineConfig({
    customLogger: createDevLogger(),
    plugins: [
        sveltekit({
            compilerOptions: {
                // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
                runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true)
            },
            adapter: adapter(),
            // resolve() has to give the same path on the server as in the browser, it is compared with the current url
            paths: { relative: false }
        }),
        icons({
            compiler: "svelte",
            // the text next to an icon or the label of its button says what it means
            iconCustomizer: (_collection, _icon, props) => {
                props["aria-hidden"] = "true";
            }
        })
    ],
    test: {
        expect: { requireAssertions: true },
        projects: [
            {
                extends: "./vite.config.ts",
                test: {
                    name: "server",
                    environment: "node",
                    include: ["src/**/*.{test,spec}.{js,ts}"],
                    exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"]
                }
            }
        ]
    }
});

// the dev server logs every request, this writes them in the format of the logger. Everything else stays as it is
function createDevLogger(): Logger {
    const logger = createLogger();

    return Object.assign(Object.create(logger) as Logger, {
        info: (message: string, options?: LogOptions) => {
            if (!logRequest(message)) {
                logger.info(message, options);
            }
        },
        error: (message: string, options?: LogErrorOptions) => {
            if (!logRequest(message)) {
                logger.error(message, options);
            }
        }
    });
}

// "200 GET /login/callback?code=...", the query is left out because it can contain a login code
function logRequest(line: string): boolean {
    const match = /^(\d{3}) [A-Z]+ [^\s?]+/.exec(stripVTControlCharacters(line));

    if (!match) {
        return false;
    }

    const status = Number(match[1]);
    const level = status >= 500 ? "error" : status >= 400 ? "warn" : "info";
    console.log(formatLog(level, ["requests"], match[0]));

    return true;
}
