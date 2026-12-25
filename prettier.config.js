/** @type {import("prettier").Config} */
const config = {
    tabWidth: 4,
    printWidth: 120,
    plugins: ["prettier-plugin-svelte"],
    overrides: [{ files: "*.svelte", options: { parser: "svelte" } }],
};

export default config;
