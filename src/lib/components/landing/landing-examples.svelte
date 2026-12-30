<!-- small examples next to each other, below the text of a landing-part. Every example is an li -->
<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        // what the examples are, only for screen readers
        label: string;
        children: Snippet;
    };

    let { label, children }: Props = $props();
</script>

<ul class="examples" aria-label={label}>{@render children()}</ul>

<style>
    .examples {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
    }

    .examples :global(.badge) {
        --badge-size: var(--font-size-s);
    }
</style>
