<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        children: Snippet;
        footer?: Snippet;
    };

    let { children, footer }: Props = $props();
</script>

<!-- the page content as a rounded panel on the frame. A layout can set --island-top, --island-left and --island-margin -->
<div class="island">
    <main id="main" tabindex="-1">
        {@render children()}
    </main>
    {@render footer?.()}
</div>

<style>
    .island {
        --island-bg: var(--color-bg);
        --island-frame: var(--color-frame);
        --island-border: 0 0 0 var(--border-width) var(--color-frame-border);
        --island-radius: var(--radius-xl);
        --island-gap: var(--space-frame);

        display: flex;
        flex-direction: column;
        min-width: 0;
        margin: var(--island-margin, 0 var(--island-gap) var(--island-gap));
        border-radius: var(--island-radius);
        background: var(--island-bg);
        box-shadow: var(--island-border);
    }

    main {
        flex: 1;
        min-width: 0;
    }

    main:focus {
        outline: none;
    }

    @media (min-width: 52rem) {
        .island {
            min-height: calc(100dvh - var(--island-top, var(--size-site-header)) - var(--island-gap));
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
                0 0 0 100vmax var(--island-frame);
            pointer-events: none;
        }
    }
</style>
