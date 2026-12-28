<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        variant?: "neutral" | "accent" | "success" | "warning" | "danger";
        children: Snippet;
    };

    let { variant = "neutral", children }: Props = $props();
</script>

<span class={["badge", variant]}>{@render children()}</span>

<style>
    .badge {
        --badge-bg: var(--color-surface-subtle);
        --badge-text: var(--color-text-muted);
        --badge-border: var(--color-border);
        --badge-radius: var(--radius-s);
        --badge-padding: 0.125rem var(--space-2);
        --badge-size: var(--font-size-xs);
        --badge-weight: var(--font-weight-medium);
        --badge-icon-size: var(--size-icon-s);

        display: inline-flex;
        align-items: center;
        gap: var(--space-1);
        padding: var(--badge-padding);
        border: var(--border-width) solid var(--badge-border);
        border-radius: var(--badge-radius);
        background: var(--badge-bg);
        color: var(--badge-text);
        /* also upright inside of a heading */
        font-family: var(--font-sans);
        font-style: normal;
        text-transform: none;
        font-size: var(--badge-size);
        font-weight: var(--badge-weight);
        line-height: var(--line-height-normal);
        white-space: nowrap;
    }

    .badge :global(svg) {
        width: var(--badge-icon-size);
        height: var(--badge-icon-size);
    }

    /* same blue as a mention */
    .accent {
        --badge-bg: color-mix(in srgb, var(--badge-text) 18%, transparent);
        --badge-text: var(--color-link);
        --badge-border: transparent;
    }

    .success {
        --badge-bg: var(--color-success-bg);
        --badge-text: var(--color-success-text);
        --badge-border: transparent;
    }

    .warning {
        --badge-bg: var(--color-warning-bg);
        --badge-text: var(--color-warning-text);
        --badge-border: transparent;
    }

    .danger {
        --badge-bg: var(--color-danger-bg);
        --badge-text: var(--color-danger-text);
        --badge-border: transparent;
    }
</style>
