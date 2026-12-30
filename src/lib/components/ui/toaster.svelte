<script lang="ts">
    import CircleCheck from "~icons/ph/check-circle-bold";
    import OctagonAlert from "~icons/ph/warning-octagon-bold";
    import X from "~icons/ph/x-bold";
    import { dismissToast, startToastTimer, stopToastTimer, toasts } from "./toast.svelte.ts";
</script>

<!-- always rendered, screen readers only announce changes of an existing region -->
<div class="toaster" aria-live="polite">
    {#each toasts as toast (toast.id)}
        <div
            class={["toast", toast.type]}
            role="group"
            onpointerenter={() => stopToastTimer(toast.id)}
            onpointerleave={() => startToastTimer(toast.id, toast.type)}
            onfocusin={() => stopToastTimer(toast.id)}
            onfocusout={() => startToastTimer(toast.id, toast.type)}
        >
            <span class="icon" aria-hidden="true">
                {#if toast.type === "success"}<CircleCheck />{:else}<OctagonAlert />{/if}
            </span>
            <p class="message">{toast.message}</p>
            <button type="button" class="close" aria-label="Dismiss" onclick={() => dismissToast(toast.id)}>
                <X />
            </button>
        </div>
    {/each}
</div>

<style>
    .toaster {
        --toaster-width: var(--size-toast);
        --toaster-offset: var(--space-4);
        --toaster-gap: var(--space-2);
        --toast-bg: var(--color-surface);
        --toast-border: var(--color-border-popup);
        --toast-radius: var(--radius-l);
        --toast-shadow: var(--shadow-popup);
        --toast-padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
        --toast-gap: var(--space-3);
        --toast-accent-width: 3px;
        --toast-success-text: var(--color-success-text);
        --toast-error-text: var(--color-danger-text);
        --toast-close-size: var(--size-hit);
        --toast-close-text: var(--color-text-muted);
        --toast-close-bg-hover: var(--color-surface-subtle);
        --toast-icon-size: var(--size-icon-l);
        --toast-duration: var(--duration-normal);

        position: fixed;
        right: var(--toaster-offset);
        bottom: var(--toaster-offset);
        z-index: var(--layer-toast);
        display: grid;
        gap: var(--toaster-gap);
        width: min(var(--toaster-width), 100% - 2 * var(--toaster-offset));
        /* open dialogs block pointer events on the body */
        pointer-events: auto;
    }

    .toaster:empty {
        pointer-events: none;
    }

    .toast {
        --toast-status-text: var(--toast-success-text);

        display: flex;
        align-items: center;
        gap: var(--toast-gap);
        padding: var(--toast-padding);
        border: var(--border-width) solid var(--toast-border);
        border-left: var(--toast-accent-width) solid var(--toast-status-text);
        border-radius: var(--toast-radius);
        background: var(--toast-bg);
        box-shadow: var(--toast-shadow);
        animation: toast-in var(--toast-duration) var(--easing);
    }

    .error {
        --toast-status-text: var(--toast-error-text);
    }

    @keyframes toast-in {
        from {
            opacity: 0;
            translate: 0 var(--space-2);
        }
    }

    .icon {
        display: inline-flex;
        flex-shrink: 0;
        color: var(--toast-status-text);
    }

    .message {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .close {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--toast-close-size);
        height: var(--toast-close-size);
        border-radius: var(--radius-m);
        color: var(--toast-close-text);
        transition: background-color var(--duration-fast);
    }

    .close:hover {
        background: var(--toast-close-bg-hover);
    }

    .icon :global(svg),
    .close :global(svg) {
        width: var(--toast-icon-size);
        height: var(--toast-icon-size);
    }
</style>
