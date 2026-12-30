<script lang="ts">
    import type { Snippet } from "svelte";
    import { afterNavigate } from "$app/navigation";
    import { navigating } from "$app/state";
    import Spinner from "#lib/components/ui/spinner.svelte";

    type Props = {
        children: Snippet;
        footer?: Snippet;
    };

    let { children, footer }: Props = $props();

    // the old page stays until the next one is loaded
    const loading = $derived(navigating.to !== null);

    // a new page slides in. Not the first one, and not a link to a part of the same page
    let entering = $state(false);

    afterNavigate(({ from, to }) => {
        if (from && from.url.pathname !== to?.url.pathname) {
            entering = true;
        }
    });

    // the animations of the content bubble up to here
    function onanimationend(event: AnimationEvent) {
        if (event.target === event.currentTarget) {
            entering = false;
        }
    }
</script>

<!-- the page content as a rounded panel on the frame. A layout can set --island-top, --island-left and --island-margin -->
<div class="island">
    <main id="main" class={{ loading, entering }} {onanimationend} tabindex="-1" aria-busy={loading || undefined}>
        {@render children()}
    </main>
    {@render footer?.()}
    {#if loading}
        <div class="spinner"><Spinner /></div>
    {/if}
</div>

<style>
    .island {
        --island-bg: var(--color-bg);
        --island-frame: var(--color-frame);
        --island-border: 0 0 0 var(--border-width) var(--color-frame-border);
        --island-shadow: var(--shadow-raised);
        --island-radius: var(--radius-xl);
        --island-gap: var(--space-frame);
        --island-loading-opacity: var(--opacity-disabled);
        --island-loading-delay: var(--duration-patience);

        display: flex;
        flex-direction: column;
        min-width: 0;
        margin: var(--island-margin, 0 var(--island-gap) var(--island-gap));
        border-radius: var(--island-radius);
        background: var(--island-bg);
        box-shadow: var(--island-border), var(--island-shadow);
    }

    main {
        flex: 1;
        min-width: 0;
    }

    main:focus {
        outline: none;
    }

    .entering {
        animation: page-in var(--duration-enter) var(--easing);
    }

    @keyframes page-in {
        from {
            opacity: 0;
            translate: 0 var(--space-5);
        }
    }

    .loading {
        opacity: var(--island-loading-opacity);
        transition: opacity var(--duration-normal) var(--island-loading-delay);
    }

    /* in the middle of the visible part, the page can be a lot longer than the window */
    .spinner {
        --spinner-size: var(--size-icon-xl);

        position: fixed;
        inset: 0;
        z-index: var(--layer-frame);
        display: grid;
        place-items: center;
        pointer-events: none;
        animation: spinner-in var(--duration-normal) var(--island-loading-delay) backwards;
    }

    @keyframes spinner-in {
        from {
            opacity: 0;
        }
    }

    @media (min-width: 52rem) {
        .island {
            min-height: calc(100dvh - var(--island-top, var(--size-site-header)) - var(--island-gap));
        }

        .spinner {
            left: var(--island-left, 0);
        }

        /* the page itself scrolls, this window stays in place and paints the frame over everything outside of it */
        .island::after {
            content: "";
            position: fixed;
            inset: var(--island-top, var(--size-site-header)) var(--island-gap) var(--island-gap)
                var(--island-left, var(--island-gap));
            z-index: var(--layer-frame);
            border-radius: var(--island-radius);
            box-shadow:
                var(--island-border),
                var(--island-shadow),
                0 0 0 100vmax var(--island-frame);
            pointer-events: none;
        }
    }
</style>
