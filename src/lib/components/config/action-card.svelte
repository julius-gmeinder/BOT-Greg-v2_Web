<!-- one thing with a short text, and what can be done about it on the right -->
<script lang="ts">
    import type { Snippet } from "svelte";
    import Card from "#lib/components/ui/card.svelte";

    type Props = {
        title: string;
        description: string;
        // the button
        children?: Snippet;
    };

    let { title, description, children }: Props = $props();
</script>

<Card>
    <div class="action-card">
        <div class="text">
            <p class="title">{title}</p>
            <p class="description">{description}</p>
        </div>
        {@render children?.()}
    </div>
</Card>

<style>
    /* same look as the settings */
    .action-card {
        --action-card-title-weight: var(--font-weight-medium);
        --action-card-description-text: var(--color-text-muted);
        --action-card-description-size: var(--font-size-s);

        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
    }

    .text {
        display: grid;
        flex: 1 1 14rem;
        gap: var(--space-1);
        min-width: 0;
    }

    .title {
        font-weight: var(--action-card-title-weight);
    }

    .description {
        color: var(--action-card-description-text);
        font-size: var(--action-card-description-size);
    }
</style>
