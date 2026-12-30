<!-- the look of the long texts: terms and privacy -->
<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<article class="legal">
    {@render children()}
</article>

<style>
    .legal {
        --legal-width: 42rem;

        width: 100%;
        max-width: var(--legal-width);
        margin: 0 auto;
        padding: var(--space-7) var(--space-4) 0;
    }

    .legal :global(i) {
        display: block;
        margin: var(--space-2) 0 var(--space-5);
        color: var(--color-text-muted);
        font-size: var(--font-size-s);
    }

    .legal :global(ol) {
        padding-left: var(--space-5);
    }

    .legal :global(ol > li) {
        margin-top: var(--space-6);
    }

    .legal :global(ol > li::marker) {
        font-family: var(--font-display);
        font-style: var(--font-style-display);
        text-transform: var(--text-transform-display);
        font-size: var(--font-size-l);
        font-weight: var(--font-weight-bold);
    }

    .legal :global(h2) {
        margin-bottom: var(--space-2);
        font-size: var(--font-size-l);
    }

    .legal :global(ul) {
        margin-top: var(--space-2);
        padding-left: var(--space-5);
        list-style: disc;
    }

    .legal :global(p + p),
    .legal :global(ul + p) {
        margin-top: var(--space-3);
    }
</style>
