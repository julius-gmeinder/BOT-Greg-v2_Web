<script lang="ts">
    import Monitor from "@lucide/svelte/icons/monitor";
    import Moon from "@lucide/svelte/icons/moon";
    import Sun from "@lucide/svelte/icons/sun";
    import type { Theme } from "#lib/models/index.ts";

    type Props = {
        theme: Theme;
    };

    let { theme }: Props = $props();

    const id = $props.id();
    const maxAge = 60 * 60 * 24 * 365;
    const options = [
        { value: "light", label: "Light", icon: Sun },
        { value: "dark", label: "Dark", icon: Moon },
        { value: "system", label: "System", icon: Monitor },
    ] as const;

    let current = $derived(theme);

    function choose(next: Theme) {
        current = next;
        document.documentElement.dataset.theme = next;
        // system = no cookie
        const value = next === "system" ? "=; max-age=0" : `=${next}; max-age=${maxAge}`;
        document.cookie = `theme${value}; path=/; samesite=lax`;
    }
</script>

<fieldset class="theme-toggle">
    <legend class="visually-hidden">Theme</legend>
    {#each options as { value, label, icon: Icon } (value)}
        <label class="option" title={label}>
            <input
                class="visually-hidden"
                type="radio"
                name="{id}-theme"
                {value}
                checked={current === value}
                onchange={() => choose(value)}
            />
            <Icon aria-hidden="true" />
            <span class="visually-hidden">{label}</span>
        </label>
    {/each}
</fieldset>

<style>
    .theme-toggle {
        --theme-toggle-bg: var(--color-surface-subtle);
        --theme-toggle-border: var(--color-frame-border);
        /* closer to the background than the border */
        --theme-toggle-line: var(--color-frame-hover);
        --theme-toggle-radius: var(--radius-m);
        --theme-toggle-option-size: var(--size-control-s);
        --theme-toggle-option-text: var(--color-text-muted);
        --theme-toggle-option-text-hover: var(--color-text);
        /* lighter than the toggle in both themes */
        --theme-toggle-option-bg-checked: light-dark(var(--color-surface), var(--color-surface-hover));
        --theme-toggle-icon-size: var(--size-icon-m);

        display: inline-flex;
        min-width: 0;
        border: var(--border-width) solid var(--theme-toggle-border);
        border-radius: var(--theme-toggle-radius);
        background: var(--theme-toggle-bg);
    }

    .option {
        --theme-toggle-option-radius: calc(var(--theme-toggle-radius) - var(--border-width));

        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: content-box;
        width: var(--theme-toggle-option-size);
        height: var(--theme-toggle-option-size);
        color: var(--theme-toggle-option-text);
        cursor: pointer;
    }

    .option + .option {
        border-left: var(--border-width) solid var(--theme-toggle-line);
    }

    .option:first-of-type {
        border-radius: var(--theme-toggle-option-radius) 0 0 var(--theme-toggle-option-radius);
    }

    .option:last-of-type {
        border-radius: 0 var(--theme-toggle-option-radius) var(--theme-toggle-option-radius) 0;
    }

    .option:hover {
        color: var(--theme-toggle-option-text-hover);
    }

    .option:has(:checked) {
        background: var(--theme-toggle-option-bg-checked);
        color: var(--theme-toggle-option-text-hover);
    }

    .option:has(:focus-visible) {
        outline: var(--focus-width) solid var(--color-focus);
        outline-offset: calc(var(--focus-width) * -1);
    }

    .option :global(svg) {
        width: var(--theme-toggle-icon-size);
        height: var(--theme-toggle-icon-size);
    }

    /* this mode removes the background, which is the only sign of the current theme */
    @media (forced-colors: active) {
        .option:has(:checked) {
            background: Highlight;
            color: HighlightText;
            forced-color-adjust: none;
        }
    }
</style>
