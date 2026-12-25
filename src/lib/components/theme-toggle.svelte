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
        --theme-toggle-border: var(--color-border);
        --theme-toggle-radius: var(--radius-m);
        --theme-toggle-padding: 2px;
        --theme-toggle-option-size: var(--size-control-s);
        --theme-toggle-option-radius: var(--radius-s);
        --theme-toggle-option-text: var(--color-text-muted);
        --theme-toggle-option-text-hover: var(--color-text);
        --theme-toggle-option-bg-checked: var(--color-surface);
        --theme-toggle-option-border-checked: var(--color-border-control);
        --theme-toggle-icon-size: var(--size-icon-m);

        display: inline-flex;
        gap: var(--theme-toggle-padding);
        min-width: 0;
        padding: var(--theme-toggle-padding);
        border: var(--border-width) solid var(--theme-toggle-border);
        border-radius: var(--theme-toggle-radius);
        background: var(--theme-toggle-bg);
    }

    .option {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--theme-toggle-option-size);
        height: var(--theme-toggle-option-size);
        border: var(--border-width) solid transparent;
        border-radius: var(--theme-toggle-option-radius);
        color: var(--theme-toggle-option-text);
        cursor: pointer;
    }

    .option:hover {
        color: var(--theme-toggle-option-text-hover);
    }

    .option:has(:checked) {
        border-color: var(--theme-toggle-option-border-checked);
        background: var(--theme-toggle-option-bg-checked);
        color: var(--theme-toggle-option-text-hover);
    }

    .option:has(:focus-visible) {
        outline: var(--focus-width) solid var(--color-focus);
        outline-offset: var(--focus-offset);
    }

    .option :global(svg) {
        width: var(--theme-toggle-icon-size);
        height: var(--theme-toggle-icon-size);
    }
</style>
