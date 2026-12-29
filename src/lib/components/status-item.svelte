<script lang="ts">
    import ChevronRight from "@lucide/svelte/icons/chevron-right";
    import ChannelMention from "#lib/components/channel-mention.svelte";
    import type { StatusItem } from "#lib/server/setup-status.ts";

    type Props = { item: StatusItem; href: string };

    let { item, href }: Props = $props();

    const pageNames = { alerts: "Alerts", filters: "Filters", settings: "Settings" };
</script>

<!-- href comes from the caller, who resolves internal links -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a class="status-item" {href}>
    <span class="text">
        <span class="title">
            {item.title}
            {#if item.channel !== undefined}
                <ChannelMention name={item.channel} />
            {/if}
        </span>
        <span class="hint">{item.hint}</span>
    </span>
    <span class="page">{pageNames[item.page]}</span>
    <span class="chevron" aria-hidden="true"><ChevronRight /></span>
</a>

<style>
    .status-item {
        /* see-through, the card can have a color */
        --status-item-bg-hover: color-mix(in srgb, var(--color-text) 6%, transparent);
        --status-item-padding: var(--space-3) var(--space-5);
        --status-item-gap: var(--space-3);
        --status-item-muted: var(--color-text-muted);
        --status-item-small: var(--font-size-s);
        --status-item-icon-size: var(--size-icon-l);
        --status-item-duration: var(--duration-fast);

        display: flex;
        align-items: center;
        gap: var(--status-item-gap);
        padding: var(--status-item-padding);
        color: inherit;
        text-decoration: none;
        transition: background-color var(--status-item-duration);
    }

    .status-item:hover {
        background: var(--status-item-bg-hover);
    }

    /* the card around it cuts off everything outside */
    .status-item:focus-visible {
        outline-offset: calc(var(--focus-width) * -1);
    }

    .text {
        display: grid;
        flex: 1;
        gap: var(--space-1);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .title {
        font-weight: var(--font-weight-semibold);
    }

    .hint,
    .page {
        color: var(--status-item-muted);
        font-size: var(--status-item-small);
    }

    .chevron {
        display: inline-flex;
        color: var(--status-item-muted);
    }

    .chevron :global(svg) {
        width: var(--status-item-icon-size);
        height: var(--status-item-icon-size);
    }
</style>
