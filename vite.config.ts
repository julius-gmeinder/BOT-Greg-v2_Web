import { defineConfig } from "vitest/config";
import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import icons from "unplugin-icons/vite";

export default defineConfig({
    plugins: [
        sveltekit({
            compilerOptions: {
                // Force runes mode for the project, except for libraries. Can be removed in svelte 6.
                runes: ({ filename }) => (filename.split(/[/\\]/).includes("node_modules") ? undefined : true),
            },
            adapter: adapter(),
            // resolve() has to give the same path on the server as in the browser, it is compared with the current url
            paths: { relative: false },
        }),
        icons({
            compiler: "svelte",
            // the text next to an icon or the label of its button says what it means
            iconCustomizer: (_collection, _icon, props) => {
                props["aria-hidden"] = "true";
            },
        }),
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
                    exclude: ["src/**/*.svelte.{test,spec}.{js,ts}"],
                },
            },
        ],
    },
});
