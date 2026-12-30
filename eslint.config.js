import path from "node:path";
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, includeIgnoreFile } from "eslint/config";
import prettier from "eslint-config-prettier";
import importSort from "eslint-plugin-simple-import-sort";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import ts from "typescript-eslint";

const gitignorePath = path.resolve(import.meta.dirname, ".gitignore");

// get an empty line before and after them
const blocks = ["if", "for", "while", "do", "switch", "try"];

export default defineConfig(
    includeIgnoreFile(gitignorePath),
    js.configs.recommended,
    ts.configs.recommendedTypeChecked,
    svelte.configs.recommended,
    prettier,
    svelte.configs.prettier,
    {
        languageOptions: {
            parserOptions: { projectService: true },
            globals: { ...globals.browser, ...globals.node }
        },
        rules: {
            // typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
            // see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
            "no-undef": "off"
        }
    },
    {
        files: ["**/*.svelte", "**/*.svelte.ts", "**/*.svelte.js"],
        languageOptions: {
            parserOptions: {
                projectService: true,
                extraFileExtensions: [".svelte"],
                parser: ts.parser
            }
        }
    },
    {
        rules: { "@typescript-eslint/no-explicit-any": "error" }
    },
    // everything about the format that prettier has no option for. After the prettier config, that one turns curly off
    {
        plugins: { "@stylistic": stylistic, "import-sort": importSort },
        rules: {
            curly: ["error", "all"],
            "@stylistic/padding-line-between-statements": [
                "error",
                { blankLine: "always", prev: "*", next: ["return", ...blocks] },
                { blankLine: "always", prev: blocks, next: "*" }
            ],
            // one group in this order, without empty lines in between
            "import-sort/imports": [
                "error",
                {
                    groups: [
                        [
                            "^\\u0000",
                            "^node:",
                            "^@?\\w",
                            "^(svelte|@sveltejs|\\$app|\\$env)(/|$)",
                            "^~icons/",
                            "^#lib/",
                            "^\\."
                        ]
                    ]
                }
            ]
        }
    }
);
