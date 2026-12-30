<script lang="ts">
    import Trash from "~icons/ph/trash-bold";
    import RoleMention from "#lib/components/role-mention.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { FilterProps } from "#lib/models/index.ts";
    import { buildFilterTitle, isDefaultFilter } from "#lib/utils/filter.ts";

    type Props = {
        filter: FilterProps & { role: { name: string; color: number } | "missing" | null };
        ondelete: () => void;
    };

    let { filter, ondelete }: Props = $props();

    const title = $derived(buildFilterTitle(filter));
    const isDefault = $derived(isDefaultFilter(filter));
</script>

<div class="filter-row">
    <div class="text">
        <p class="title">{title}</p>
        {#if isDefault || filter.role !== null}
            <p class="meta">
                {#if filter.role !== null}
                    <span>
                        <span class="visually-hidden">Role: </span>
                        {#if filter.role === "missing"}
                            <RoleMention name="deleted role" missing />
                        {:else}
                            <RoleMention name={filter.role.name} color={filter.role.color} />
                        {/if}
                    </span>
                {/if}
                <!-- last, so the roles of all rows line up -->
                {#if isDefault}
                    <Badge variant="accent">Default</Badge>
                {/if}
            </p>
        {/if}
    </div>
    <Button variant="ghost" size="s" aria-label="Delete filter {title}" onclick={ondelete}>
        <Trash aria-hidden="true" />
    </Button>
</div>

<style>
    /* same look as a server in the overview */
    .filter-row {
        --filter-row-bg: var(--color-surface);
        --filter-row-border: var(--color-border);
        --filter-row-shadow: var(--shadow-resting);
        --filter-row-radius: var(--radius-l);
        --filter-row-padding: var(--space-3) var(--space-4);
        --filter-row-gap: var(--space-4);
        --filter-row-meta-text: var(--color-text-muted);
        --filter-row-meta-size: var(--font-size-s);

        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--filter-row-gap);
        padding: var(--filter-row-padding);
        border: var(--border-width) solid var(--filter-row-border);
        border-radius: var(--filter-row-radius);
        background: var(--filter-row-bg);
        box-shadow: var(--filter-row-shadow);
    }

    .text {
        display: grid;
        gap: var(--space-1);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .title {
        font-weight: var(--font-weight-semibold);
    }

    .meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-1) var(--space-2);
        color: var(--filter-row-meta-text);
        font-size: var(--filter-row-meta-size);
    }
</style>
