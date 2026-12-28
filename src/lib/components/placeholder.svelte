<!-- TODO: content. Marks a place that is still empty, --placeholder-height comes from the page -->
<script lang="ts">
    type Props = { id?: string };

    let { id }: Props = $props();
</script>

<section {id} class="placeholder" aria-label="Placeholder">
    <h2>Placeholder</h2>
    <p>Nothing here yet.</p>
</section>

<style>
    .placeholder {
        display: grid;
        place-content: center;
        justify-items: center;
        gap: var(--space-2);
        min-height: var(--placeholder-height);
        padding: var(--space-5);
        border: var(--focus-width) dashed var(--color-border-hover);
        border-radius: var(--radius-xl);
        color: var(--color-text-muted);
    }
</style>
