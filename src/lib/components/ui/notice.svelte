<script lang="ts">
    import Info from "@lucide/svelte/icons/info";
    import OctagonAlert from "@lucide/svelte/icons/octagon-alert";
    import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
    import type { Snippet } from "svelte";

    type Props = {
        variant?: "info" | "warning" | "danger";
        title?: string;
        children: Snippet;
        actions?: Snippet;
    };

    let { variant = "info", title, children, actions }: Props = $props();

    const icons = { info: Info, warning: TriangleAlert, danger: OctagonAlert };
    const Icon = $derived(icons[variant]);
</script>

<div class={["notice", variant]} role={variant === "danger" ? "alert" : "note"}>
    <span class="icon" aria-hidden="true"><Icon /></span>
    <div class="body">
        {#if title}
            <p class="title">{title}</p>
        {/if}
        <div>{@render children()}</div>
        {#if actions}
            <div class="actions">{@render actions()}</div>
        {/if}
    </div>
</div>

<style>
    .notice {
        --notice-bg: var(--color-surface-subtle);
        --notice-border: var(--color-border);
        --notice-icon-text: var(--color-text-muted);
        --notice-title-weight: var(--font-weight-bold);
        --notice-radius: var(--radius-l);
        --notice-padding: var(--space-4);
        --notice-gap: var(--space-3);
        --notice-icon-size: var(--size-icon-l);

        display: flex;
        align-items: flex-start;
        gap: var(--notice-gap);
        padding: var(--notice-padding);
        border: var(--border-width) solid var(--notice-border);
        border-radius: var(--notice-radius);
        background: var(--notice-bg);
    }

    .warning {
        --notice-bg: var(--color-warning-bg);
        --notice-border: var(--color-accent-border);
        --notice-icon-text: var(--color-warning-text);
    }

    .danger {
        --notice-bg: var(--color-danger-bg);
        --notice-border: var(--color-danger);
        --notice-icon-text: var(--color-danger-text);
    }

    .icon {
        display: inline-flex;
        flex-shrink: 0;
        color: var(--notice-icon-text);
    }

    .icon :global(svg) {
        width: var(--notice-icon-size);
        height: var(--notice-icon-size);
    }

    .body {
        display: grid;
        gap: var(--space-1);
        min-width: 0;
        overflow-wrap: break-word;
    }

    .title {
        font-weight: var(--notice-title-weight);
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin-top: var(--space-2);
    }
</style>
