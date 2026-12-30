<script lang="ts">
    import { Dialog } from "bits-ui";
    import type { Snippet } from "svelte";
    import X from "~icons/ph/x-bold";

    type Props = {
        open?: boolean;
        title: string;
        description?: string | Snippet;
        children: Snippet;
        footer?: Snippet;
        trigger?: Snippet;
    };

    let { open = $bindable(false), title, description, children, footer, trigger }: Props = $props();
</script>

<Dialog.Root bind:open>
    {#if trigger}
        <!-- the trigger brings its own button, its click bubbles up to the wrapper -->
        <Dialog.Trigger>
            {#snippet child({ props })}
                <span {...props} class="dialog-trigger" {...{ tabindex: -1 }}>
                    {@render trigger()}
                </span>
            {/snippet}
        </Dialog.Trigger>
    {/if}
    <Dialog.Portal>
        <Dialog.Overlay class="dialog-overlay" />
        <Dialog.Content class="dialog-content">
            <header class="dialog-header">
                <div class="dialog-heading">
                    <Dialog.Title class="dialog-title">{title}</Dialog.Title>
                    {#if description}
                        <Dialog.Description class="dialog-description">
                            {#if typeof description === "string"}
                                {description}
                            {:else}
                                {@render description()}
                            {/if}
                        </Dialog.Description>
                    {/if}
                </div>
                <Dialog.Close class="dialog-close" aria-label="Close">
                    <X />
                </Dialog.Close>
            </header>
            <div class="dialog-body">
                {@render children()}
            </div>
            {#if footer}
                <footer class="dialog-footer">
                    {@render footer()}
                </footer>
            {/if}
        </Dialog.Content>
    </Dialog.Portal>
</Dialog.Root>

<style>
    /* rendered in a portal, so the vars live on :root */
    :global(:root) {
        --dialog-bg: var(--color-surface);
        --dialog-border: var(--color-border);
        --dialog-radius: var(--radius-l);
        --dialog-shadow: var(--shadow-popup);
        --dialog-width: var(--size-dialog);
        --dialog-margin: var(--space-4);
        --dialog-padding: var(--space-5);
        --dialog-gap: var(--space-4);
        --dialog-overlay-bg: var(--color-overlay);
        --dialog-title-size: var(--font-size-l);
        --dialog-description-text: var(--color-text-muted);
        --dialog-close-size: var(--size-hit);
        --dialog-close-text: var(--color-text-muted);
        --dialog-close-bg-hover: var(--color-surface-subtle);
        --dialog-close-radius: var(--radius-m);
        --dialog-icon-size: var(--size-icon-l);
        --dialog-duration: var(--duration-normal);
        --dialog-duration-out: var(--duration-fast);
    }

    .dialog-trigger {
        display: contents;
    }

    :global(.dialog-overlay) {
        position: fixed;
        inset: 0;
        z-index: var(--layer-dialog);
        background: var(--dialog-overlay-bg);
    }

    :global(.dialog-content) {
        position: fixed;
        top: 50%;
        left: 50%;
        z-index: var(--layer-dialog);
        display: flex;
        flex-direction: column;
        width: min(var(--dialog-width), 100% - 2 * var(--dialog-margin));
        max-height: calc(100dvh - 2 * var(--dialog-margin));
        border: var(--border-width) solid var(--dialog-border);
        border-radius: var(--dialog-radius);
        background: var(--dialog-bg);
        box-shadow: var(--dialog-shadow);
        translate: -50% -50%;
    }

    :global(.dialog-overlay[data-state="open"]) {
        animation: dialog-overlay-in var(--dialog-duration) var(--easing);
    }

    :global(.dialog-content[data-state="open"]) {
        animation: dialog-in var(--dialog-duration) var(--easing);
    }

    /*
     * bits ui keeps the dialog until this is done. Own keyframes, the browser does not restart an animation with the
     * same name. forwards, so it does not flash at the end
     */
    :global(.dialog-overlay[data-state="closed"]) {
        animation: dialog-overlay-out var(--dialog-duration-out) var(--easing) forwards;
    }

    :global(.dialog-content[data-state="closed"]) {
        animation: dialog-out var(--dialog-duration-out) var(--easing) forwards;
    }

    @keyframes -global-dialog-overlay-in {
        from {
            opacity: 0;
        }
    }

    @keyframes -global-dialog-overlay-out {
        to {
            opacity: 0;
        }
    }

    @keyframes -global-dialog-out {
        to {
            opacity: 0;
            scale: 0.94;
        }
    }

    @keyframes -global-dialog-in {
        from {
            opacity: 0;
            scale: 0.94;
            translate: -50% calc(-50% + var(--space-6));
        }
    }

    .dialog-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--dialog-gap);
        padding: var(--dialog-padding) var(--dialog-padding) 0;
    }

    .dialog-heading {
        display: grid;
        gap: var(--space-1);
        min-width: 0;
    }

    :global(.dialog-title) {
        font-family: var(--font-display);
        font-style: var(--font-style-display);
        text-transform: var(--text-transform-display);
        font-size: var(--dialog-title-size);
        font-weight: var(--font-weight-bold);
    }

    :global(.dialog-description) {
        color: var(--dialog-description-text);
    }

    :global(.dialog-close) {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--dialog-close-size);
        height: var(--dialog-close-size);
        border-radius: var(--dialog-close-radius);
        color: var(--dialog-close-text);
        transition: background-color var(--duration-fast);
    }

    :global(.dialog-close:hover) {
        background: var(--dialog-close-bg-hover);
    }

    :global(.dialog-close svg) {
        width: var(--dialog-icon-size);
        height: var(--dialog-icon-size);
    }

    /* only the body scrolls, title and buttons stay visible */
    .dialog-body {
        display: grid;
        align-content: start;
        gap: var(--dialog-gap);
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: var(--dialog-gap) var(--dialog-padding);
    }

    .dialog-body:last-child {
        padding-bottom: var(--dialog-padding);
    }

    .dialog-footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--space-2);
        padding: var(--space-2) var(--dialog-padding) var(--dialog-padding);
    }
</style>
