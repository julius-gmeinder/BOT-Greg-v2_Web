<!-- one entry of a list, same look as a server in the overview: text on the left, what can be done with it on the right -->
<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<div class="row">{@render children()}</div>

<style>
    .row {
        --row-bg: var(--color-surface);
        --row-border: var(--color-border);
        --row-shadow: var(--shadow-resting);
        --row-radius: var(--radius-l);
        --row-padding: var(--space-3) var(--space-4);
        --row-gap: var(--space-4);

        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--row-gap);
        padding: var(--row-padding);
        border: var(--border-width) solid var(--row-border);
        border-radius: var(--row-radius);
        background: var(--row-bg);
        box-shadow: var(--row-shadow);
    }
</style>
