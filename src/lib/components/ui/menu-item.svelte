<script lang="ts">
    import { DropdownMenu } from "bits-ui";
    import type { Snippet } from "svelte";

    type Props = {
        // makes it a real link
        href?: string;
        onselect?: () => void;
        current?: boolean;
        muted?: boolean;
        children: Snippet;
    };

    let { href, onselect, current = false, muted = false, children }: Props = $props();
</script>

<DropdownMenu.Item
    class={["menu-item", { "menu-item-muted": muted, "menu-item-current": current }]}
    onSelect={onselect}
    aria-current={current ? "true" : undefined}
>
    {#snippet child({ props })}
        {#if href}
            <!-- resolved by the caller -->
            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
            <a {...props} {href}>{@render children()}</a>
        {:else}
            <div {...props}>{@render children()}</div>
        {/if}
    {/snippet}
</DropdownMenu.Item>

<style>
    /* rendered in a portal, so the vars live on :root */
    :global(:root) {
        --menu-item-height: var(--size-control-m);
        --menu-item-padding: var(--space-2) var(--space-4);
        --menu-item-gap: var(--space-2);
        --menu-item-text: var(--color-text);
        --menu-item-text-muted: var(--color-text-muted);
        --menu-item-bg-current: var(--color-surface-subtle);
        /* one step more than the current one, so it is visible there too */
        --menu-item-bg-hover: var(--color-surface-active);
        --menu-item-icon-size: var(--size-icon-m);
    }

    :global(.menu-item) {
        display: flex;
        align-items: center;
        gap: var(--menu-item-gap);
        min-height: var(--menu-item-height);
        padding: var(--menu-item-padding);
        color: var(--menu-item-text);
        line-height: var(--line-height-tight);
        text-decoration: none;
        cursor: pointer;
        user-select: none;
        outline: none;
    }

    :global(.menu-item-muted) {
        color: var(--menu-item-text-muted);
    }

    :global(.menu-item-current) {
        background: var(--menu-item-bg-current);
    }

    :global(.menu-item[data-highlighted]) {
        background: var(--menu-item-bg-hover);
        color: var(--menu-item-text);
    }

    :global(.menu-item svg) {
        flex-shrink: 0;
        width: var(--menu-item-icon-size);
        height: var(--menu-item-icon-size);
    }
</style>
