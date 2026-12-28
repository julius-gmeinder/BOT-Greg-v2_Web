<script lang="ts">
    import ChevronRight from "@lucide/svelte/icons/chevron-right";
    import ChannelMention from "#lib/components/channel-mention.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import type { StatusItem } from "#lib/server/setup-status.ts";

    type Props = { item: StatusItem; href: string };

    let { item, href }: Props = $props();
</script>

<!-- href comes from the caller, who resolves internal links -->
<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a class={["status-item", item.state]} {href}>
    <span class="text">
        <span class="title">
            {item.title}
            {#if item.state === "problem"}
                <Badge variant="warning">Check this</Badge>
            {/if}
        </span>
        <span class="value">
            {#if typeof item.value === "string"}{item.value}{:else}<ChannelMention name={item.value.channel} />{/if}
        </span>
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
        --status-item-padding: var(--space-4) var(--space-5);
        --status-item-gap: var(--space-3);
        --status-item-muted: var(--color-text-muted);
        --status-item-small: var(--font-size-s);
        --status-item-icon-size: var(--size-icon-l);
        --status-item-duration: var(--duration-fast);

        display: flex;
        align-items: center;
        justify-content: space-between;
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

    .problem {
        --status-item-border: var(--color-accent-border);
        --status-item-border-hover: var(--color-accent-border);
    }

    .text {
        display: grid;
        gap: var(--space-1);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .title {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        font-weight: var(--font-weight-medium);
    }

    .value {
        color: var(--status-item-muted);
    }

    .hint {
        font-size: var(--status-item-small);
    }

    .chevron {
        display: inline-flex;
        flex-shrink: 0;
        color: var(--status-item-muted);
    }

    .chevron :global(svg) {
        width: var(--status-item-icon-size);
        height: var(--status-item-icon-size);
    }
</style>
