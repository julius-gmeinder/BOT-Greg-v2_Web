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

    let open = $state(false);
    let hasFocusable = $state(false);

    // Bits UI never opens a tooltip on touch, so a tap toggles it here
    let tapped: { wasOpen: boolean } | null = null;

    function rememberTap(event: PointerEvent) {
        tapped = event.pointerType === "touch" ? { wasOpen: open } : null;
    }

    function toggleOnTap() {
        if (tapped) open = !tapped.wasOpen;
        tapped = null;
    }

    // only add a tab stop if the content has none of its own
    const detect: Attachment = (node) => {
        hasFocusable = node.querySelector(focusable) !== null;
    };
</script>

<Tooltip.Provider delayDuration={300}>
    <Tooltip.Root bind:open>
        <Tooltip.Trigger>
            {#snippet child({ props })}
                <span
                    {...props}
                    class="tooltip-trigger"
                    {...{ tabindex: hasFocusable ? undefined : 0 }}
                    aria-describedby="{id}-text"
                    onpointerdown={(event) => {
                        rememberTap(event);
                        (props.onpointerdown as (event: PointerEvent) => void)(event);
                    }}
                    onclick={(event) => {
                        (props.onclick as (event: MouseEvent) => void)(event);
                        toggleOnTap();
                    }}
                    onfocusin={props.onfocus as (event: FocusEvent) => void}
                    onfocusout={props.onblur as (event: FocusEvent) => void}
                    {@attach detect}
                >
                    {@render children()}
                </span>
            {/snippet}
        </Tooltip.Trigger>
        <Tooltip.Portal>
            <Tooltip.Content class="tooltip-content" side="bottom" align="start" sideOffset={8} collisionPadding={8}>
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
        --tooltip-bg: var(--color-surface);
        --tooltip-border: var(--color-border-hover);
        --tooltip-shadow: var(--shadow-popup);
        --tooltip-text: var(--color-text);
        --tooltip-radius: var(--radius-l);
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
        border: var(--border-width) solid var(--tooltip-border);
        border-radius: var(--tooltip-radius);
        background: var(--tooltip-bg);
        box-shadow: var(--tooltip-shadow);
        color: var(--tooltip-text);
        font-size: var(--tooltip-size);
        line-height: var(--line-height-normal);
        text-wrap: pretty;
    }
</style>
