<script lang="ts">
    import { resolve } from "$app/paths";
    import CircleCheck from "@lucide/svelte/icons/circle-check";
    import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
    import PageHeader from "#lib/components/page-header.svelte";
    import Placeholder from "#lib/components/placeholder.svelte";
    import StatusItem from "#lib/components/status-item.svelte";
    import type { PageProps } from "./$types";

    let { data, params }: PageProps = $props();

    const paths = $derived({
        alerts: resolve("/configuration/[guildId]/alerts", { guildId: params.guildId }),
        filters: resolve("/configuration/[guildId]/filters", { guildId: params.guildId }),
        settings: resolve("/configuration/[guildId]/settings", { guildId: params.guildId }),
    });
    const fine = $derived(data.status.problems === 0);
</script>

<div class="dashboard">
    <PageHeader title="Dashboard" />
    <Placeholder />
    <p class={["summary", { fine }]}>
        <span class="icon" aria-hidden="true">
            {#if fine}<CircleCheck />{:else}<TriangleAlert />{/if}
        </span>
        {data.status.summary}
    </p>
    <ul class="items">
        {#each data.status.items as item (item.id)}
            <li><StatusItem {item} href={paths[item.page]} /></li>
        {/each}
    </ul>
</div>

<style>
    .dashboard {
        --dashboard-gap: var(--space-4);
        --placeholder-height: 14rem;
        /* blue = the user has to act, like in the rows below */
        --summary-text: var(--color-note);
        --summary-size: var(--font-size-l);
        --summary-icon-size: var(--size-icon-l);
        --items-gap: var(--space-2);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dashboard-gap);
    }

    .summary {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        color: var(--summary-text);
        font-size: var(--summary-size);
        font-weight: var(--font-weight-medium);
    }

    .fine {
        --summary-text: var(--color-success-text);
    }

    .icon {
        display: inline-flex;
        flex-shrink: 0;
    }

    .icon :global(svg) {
        width: var(--summary-icon-size);
        height: var(--summary-icon-size);
    }

    .items {
        display: grid;
        gap: var(--items-gap);
        padding: 0;
        list-style: none;
    }
</style>
