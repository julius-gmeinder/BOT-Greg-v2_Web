<script lang="ts">
    import { Tooltip } from "bits-ui";
    import type { Snippet } from "svelte";
    import type { Attachment } from "svelte/attachments";

    type Props = {
        text: string;
        children: Snippet;
    };

    let { text, children }: Props = $props();

    const id = $props.id();
    const focusable = "a[href], button, input, select, textarea, [tabindex]";

    let hasFocusable = $state(false);

    // only add a tab stop if the content has none of its own
    const detect: Attachment = (node) => {
        hasFocusable = node.querySelector(focusable) !== null;
    };
</script>

<Tooltip.Provider delayDuration={300}>
    <Tooltip.Root>
        <Tooltip.Trigger>
            {#snippet child({ props })}
                <span
                    {...props}
                    class="tooltip-trigger"
                    {...{ tabindex: hasFocusable ? undefined : 0 }}
                    aria-describedby="{id}-text"
                    onfocusin={props.onfocus as (event: FocusEvent) => void}
                    onfocusout={props.onblur as (event: FocusEvent) => void}
                    {@attach detect}
                >
                    {@render children()}
                </span>
            {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Portal>
            <Tooltip.Content class="tooltip-content" sideOffset={6} collisionPadding={8}>
                {text}
            </Tooltip.Content>
        </Tooltip.Portal>
    </Tooltip.Root>
</Tooltip.Provider>
<!-- the popup only exists while open, screen readers get the text from here -->
<span id="{id}-text" hidden>{text}</span>

<style>
    /* rendered in a portal, so the vars live on :root */
    :global(:root) {
        --tooltip-bg: var(--color-text);
        --tooltip-text: var(--color-bg);
        --tooltip-radius: var(--radius-m);
        --tooltip-padding: var(--space-2) var(--space-3);
        --tooltip-size: var(--font-size-s);
        --tooltip-max-width: var(--size-tooltip-max);
    }

    .tooltip-trigger {
        display: inline-flex;
        border-radius: var(--radius-s);
    }

    :global(.tooltip-content) {
        z-index: var(--layer-popup);
        max-width: var(--tooltip-max-width);
        padding: var(--tooltip-padding);
        border-radius: var(--tooltip-radius);
        background: var(--tooltip-bg);
        color: var(--tooltip-text);
        font-size: var(--tooltip-size);
        line-height: var(--line-height-tight);
    }
</style>
