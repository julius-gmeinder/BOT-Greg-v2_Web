<!-- everything the user should look at in one card. Looks like a warning while something is broken -->
<script lang="ts">
    import StatusItem from "#lib/components/config/status-item.svelte";
    import type { StatusItem as Item } from "#lib/server/setup-status.ts";

    type Props = {
        items: Item[];
        paths: Record<Item["page"], string>;
    };

    let { items, paths }: Props = $props();

    // hints dont count
    const broken = $derived(items.some((item) => item.type === "problem"));
</script>

<section class={["attention-card", { broken }]}>
    <h2 class="header">{broken ? "Needs your attention" : "Everything is set up"}</h2>
    {#if items.length > 0}
        <ul class="items">
            {#each items as item (item.id)}
                <li><StatusItem {item} href={paths[item.page]} /></li>
            {/each}
        </ul>
    {/if}
</section>

<style>
    .attention-card {
        --attention-card-bg: var(--color-surface);
        --attention-card-border: var(--color-border);
        --attention-card-line: var(--color-border);
        --attention-card-shadow: var(--shadow-resting);
        --attention-card-radius: var(--radius-l);
        --attention-card-header-padding: var(--space-4) var(--space-5);
        --attention-card-header-size: var(--font-size-l);

        overflow: hidden;
        border: var(--border-width) solid var(--attention-card-border);
        border-radius: var(--attention-card-radius);
        background: var(--attention-card-bg);
        box-shadow: var(--attention-card-shadow);
    }

    /* same as a warning notice */
    .broken {
        --attention-card-bg: var(--color-warning-bg);
        --attention-card-border: var(--color-accent-border);
        --attention-card-line: color-mix(in srgb, var(--color-accent-border) 35%, transparent);
    }

    .header {
        padding: var(--attention-card-header-padding);
        font-size: var(--attention-card-header-size);
    }

    .items {
        padding: 0;
        list-style: none;
    }

    li {
        border-top: var(--border-width) solid var(--attention-card-line);
    }
</style>
