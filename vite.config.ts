import { defineConfig } from "vitest/config";
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";

export default defineConfig({
    plugins: [
        sveltekit({
            compilerOptions: {
                // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
                runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true),
            },
            adapter: adapter(),
        }),
    ],
    test: {
        expect: { requireAssertions: true },
        // fake values, the app does not start without them
        env: {
            DISCORD_CLIENT_ID: "100",
            DISCORD_CLIENT_SECRET: "test-client-secret",
            DISCORD_TOKEN: "test-bot-token",
            API_BASE: "http://api.test/",
            SESSION_SECRET: Buffer.alloc(32, 1).toString("base64"),
            ORIGIN: "http://localhost:5173",
        },
        projects: [
            {
                extends: "./vite.config.ts",
                test: {
                    name: "server",
                    environment: "node",
                    include: ["src/**/*.{test,spec}.{js,ts}"],
                    exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"],
                },
            },
        ],
    },
});
