<script lang="ts">
    import ChevronRight from "@lucide/svelte/icons/chevron-right";
    import ChannelMention from "#lib/components/channel-mention.svelte";
    import type { StatusItem } from "#lib/server/setup-status.ts";

    type Props = { item: StatusItem; href: string };

    let { item, href }: Props = $props();
</script>

<!-- href comes from the caller, who resolves internal links -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a class="status-item" {href}>
    <span class="title">{item.title}</span>
    <span class="status">
        {#if typeof item.value === "string"}
            <span class="value">{item.value}</span>
        {:else}
            <span><ChannelMention name={item.value.channel} /></span>
        {/if}
        {#if item.hint}
            <span class="hint">{item.hint}</span>
        {/if}
    </span>
    <span class="chevron" aria-hidden="true"><ChevronRight /></span>
</a>

<style>
    .status-item {
        --status-item-bg: var(--color-surface);
        --status-item-bg-hover: var(--color-surface-hover);
        --status-item-border: var(--color-border);
        --status-item-border-hover: var(--color-border-hover);
        --status-item-radius: var(--radius-l);
        --status-item-padding: var(--space-3) var(--space-4);
        --status-item-gap: var(--space-1) var(--space-4);
        --status-item-min-height: var(--size-hit);
        --status-item-muted: var(--color-text-muted);
        /* same as in the server overview: blue = the user has to act */
        --status-item-act: var(--color-note);
        --status-item-small: var(--font-size-s);
        --status-item-icon-size: var(--size-icon-l);
        --status-item-duration: var(--duration-fast);

        display: grid;
        grid-template-areas:
            "title chevron"
            "status chevron";
        grid-template-columns: minmax(0, 1fr) auto;
        align-items: center;
        gap: var(--status-item-gap);
        padding: var(--status-item-padding);
        border: var(--border-width) solid var(--status-item-border);
        border-radius: var(--status-item-radius);
        background: var(--status-item-bg);
        color: inherit;
        text-decoration: none;
        transition:
            background-color var(--status-item-duration),
            border-color var(--status-item-duration);
    }

    .status-item:hover {
        border-color: var(--status-item-border-hover);
        background: var(--status-item-bg-hover);
    }

    .title {
        grid-area: title;
        font-weight: var(--font-weight-semibold);
    }

    .status {
        display: grid;
        grid-area: status;
        align-content: center;
        gap: var(--space-1);
        min-width: 0;
        font-size: var(--status-item-small);
        overflow-wrap: anywhere;
    }

    .value {
        color: var(--status-item-muted);
    }

    /* only problems have one */
    .hint {
        color: var(--status-item-act);
        font-weight: var(--font-weight-medium);
    }

    .chevron {
        display: inline-flex;
        grid-area: chevron;
        color: var(--status-item-muted);
    }

    .chevron :global(svg) {
        width: var(--status-item-icon-size);
        height: var(--status-item-icon-size);
    }

    @media (min-width: 40rem) {
        .status-item {
            grid-template-areas: "title status chevron";
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
        }

        .status {
            min-height: var(--status-item-min-height);
        }
    }
</style>
