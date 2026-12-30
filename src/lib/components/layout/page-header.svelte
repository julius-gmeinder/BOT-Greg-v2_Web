<script lang="ts">
    import type { Snippet } from "svelte";
    import InfoTip from "#lib/components/ui/info-tip.svelte";

    type Props = {
        title: string;
        // shown in a tooltip next to the title
        description?: string;
        actions?: Snippet;
    };

    let { title, description, actions }: Props = $props();
</script>

<svelte:head>
    <title>{title} · BOT Greg</title>
</svelte:head>

<header class="page-header">
    <div class="heading">
        <h1>{title}</h1>
        {#if description}
            <InfoTip label={title} text={description} />
        {/if}
    </div>
    {#if actions}
        <div class="actions">{@render actions()}</div>
    {/if}
</header>

<style>
    .page-header {
        --page-header-gap: var(--space-4);

        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--page-header-gap);
        min-width: 0;
    }

    .heading {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
    }
</style>
