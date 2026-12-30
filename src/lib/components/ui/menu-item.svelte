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
    class={["popup-item menu-item", { "menu-item-muted": muted, "popup-item-current": current }]}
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
    :global(.menu-item) {
        color: var(--color-text);
        text-decoration: none;
    }

    :global(.menu-item-muted:not([data-highlighted])) {
        color: var(--color-text-muted);
    }
</style>
