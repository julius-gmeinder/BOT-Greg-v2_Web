<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        title: string;
        description?: string;
        actions?: Snippet;
    };

    let { title, description, actions }: Props = $props();
</script>

<svelte:head>
    <title>{title} · Greg</title>
</svelte:head>

<header class="page-header">
    <div class="heading">
        <h1>{title}</h1>
        {#if description}
            <p class="description">{description}</p>
        {/if}
    </div>
    {#if actions}
        <div class="actions">{@render actions()}</div>
    {/if}
</header>

<style>
    .page-header {
        --page-header-gap: var(--space-4);
        --page-header-description-text: var(--color-text-muted);

        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--page-header-gap);
        min-width: 0;
    }

    .heading {
        display: grid;
        gap: var(--space-1);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .description {
        color: var(--page-header-description-text);
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
    }
</style>
