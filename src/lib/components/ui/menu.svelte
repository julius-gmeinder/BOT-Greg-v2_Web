<script lang="ts">
    import { DropdownMenu } from "bits-ui";
    import type { Snippet } from "svelte";

    type Props = {
        // of the button, for screen readers
        label: string;
        heading?: string;
        // content of the button, not a button itself
        trigger: Snippet;
        // button and popup are as wide as the container
        fill?: boolean;
        // menu items
        children: Snippet;
    };

    let { label, heading, trigger, fill = false, children }: Props = $props();
</script>

<DropdownMenu.Root>
    <DropdownMenu.Trigger class={["menu-trigger", { "menu-trigger-fill": fill }]} aria-label={label}>
        {@render trigger()}
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
        <DropdownMenu.Content
            class={["menu-content", { "menu-content-fill": fill }]}
            sideOffset={fill ? 4 : 8}
            collisionPadding={8}
            align="start"
        >
            {#if heading}
                <p class="menu-heading">{heading}</p>
            {/if}
            {@render children()}
        </DropdownMenu.Content>
    </DropdownMenu.Portal>
</DropdownMenu.Root>

<style>
    /* rendered in a portal, so the vars live on :root */
    :global(:root) {
        --menu-bg: var(--color-surface);
        --menu-border: var(--color-border-hover);
        --menu-radius: var(--radius-l);
        --menu-shadow: var(--shadow-popup);
        --menu-padding: var(--space-1);
        --menu-min-width: 11rem;
        --menu-max-width: var(--size-tooltip-max);
        --menu-heading-text: var(--color-text-muted);
        --menu-heading-size: var(--font-size-s);
        --menu-max-height: var(--size-popup-max);
        --menu-heading-padding: var(--space-2) var(--space-3);
        --menu-trigger-ring: var(--color-border-hover);
    }

    :global(.menu-trigger) {
        display: inline-flex;
        flex-shrink: 0;
        border-radius: var(--radius-round);
    }

    :global(.menu-trigger-fill) {
        width: 100%;
        border-radius: var(--radius-l);
    }

    :global(.menu-trigger:not(.menu-trigger-fill):is(:hover, [data-state="open"])) {
        box-shadow: 0 0 0 var(--focus-width) var(--menu-trigger-ring);
    }

    :global(.menu-content) {
        z-index: var(--layer-popup);
        min-width: var(--menu-min-width);
        max-width: var(--menu-max-width);
        max-height: min(var(--menu-max-height), var(--bits-dropdown-menu-content-available-height));
        overflow-y: auto;
        padding: var(--menu-padding);
        border: var(--border-width) solid var(--menu-border);
        border-radius: var(--menu-radius);
        background: var(--menu-bg);
        box-shadow: var(--menu-shadow);
    }

    :global(.menu-content-fill) {
        width: var(--bits-dropdown-menu-anchor-width);
        max-width: none;
    }

    :global(.menu-content:focus) {
        outline: none;
    }

    .menu-heading {
        padding: var(--menu-heading-padding);
        overflow: hidden;
        color: var(--menu-heading-text);
        font-size: var(--menu-heading-size);
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
