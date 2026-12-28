<script lang="ts">
    import Plus from "@lucide/svelte/icons/plus";
    import type { PageProps } from "./$types";
    import { enhance } from "$app/forms";
    import ActionCard from "#lib/components/action-card.svelte";
    import FilterCard from "#lib/components/filter-card.svelte";
    import FilterForm from "#lib/components/filter-form.svelte";
    import PageHeader from "#lib/components/page-header.svelte";
    import RoleMention from "#lib/components/role-mention.svelte";
    import { submitAction } from "#lib/components/submit-action.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import Notice from "#lib/components/ui/notice.svelte";
    import { buildFilterName, maxFilters } from "#lib/utils/filter.ts";

    let { data }: PageProps = $props();

    let addOpen = $state(false);
    let deleteOpen = $state(false);
    // kept after closing, so the text of the dialog does not change while it fades out
    let selected = $state<(typeof data.filters)[number]>();
    let deleting = $state(false);

    const full = $derived(data.filters.length >= maxFilters);
    const selectedRole = $derived(selected?.role && selected.role !== "missing" ? selected.role : null);

    function askDelete(filter: (typeof data.filters)[number]) {
        selected = filter;
        deleteOpen = true;
    }
</script>

<div class="filters-page">
    <PageHeader
        title="Filters"
        description="All properties of one filter have to fit. With several filters, one of them has to fit."
    >
        {#snippet actions()}
            <span class="counter">
                <span class="visually-hidden">Filters used: </span>{data.filters.length} / {maxFilters}
            </span>
            <Button variant="primary" icon={Plus} disabled={full} onclick={() => (addOpen = true)}>Add filter</Button>
        {/snippet}
    </PageHeader>

    {#if full}
        <Notice>You reached the limit of {maxFilters} filters. Delete one to add another.</Notice>
    {/if}

    {#if data.filters.length === 0}
        <ActionCard
            title="No filters"
            description="Greg alerts for every match and result, which is a lot more than HLTV covers. Add a filter to narrow it down."
        />
    {:else}
        <ul class="filters">
            {#each data.filters as filter (filter.id)}
                <li><FilterCard {filter} ondelete={() => askDelete(filter)} /></li>
            {/each}
        </ul>
    {/if}
</div>

<Dialog bind:open={addOpen} title="Add filter">
    <FilterForm ondone={() => (addOpen = false)} />
</Dialog>

<Dialog bind:open={deleteOpen} title="Delete filter?">
    {#if selected}
        <p class="delete-name">{buildFilterName(selected)}</p>
    {/if}
    {#if selectedRole}
        <p class="delete-name">
            Its role <RoleMention name={selectedRole.name} color={selectedRole.color} /> gets deleted too, together with its
            role links. Members lose it.
        </p>
    {/if}
    {#if data.filters.length === 1}
        <Notice variant="warning">
            This is your last filter. Without filters Greg alerts for every match and result.
        </Notice>
    {/if}

    {#snippet footer()}
        <Button onclick={() => (deleteOpen = false)}>Cancel</Button>
        <form
            method="POST"
            action="?/delete"
            {@attach enhance(
                submitAction({
                    success: "Filter deleted",
                    onstart: () => (deleting = true),
                    onend: () => (deleting = false),
                    ondone: () => (deleteOpen = false),
                }),
            )}
        >
            <input type="hidden" name="filterId" value={selected?.id} />
            <Button type="submit" variant="danger" loading={deleting}>Delete filter</Button>
        </form>
    {/snippet}
</Dialog>

<style>
    .filters-page {
        --filters-page-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--filters-page-gap);
    }

    .counter {
        --filters-counter-text: var(--color-text-muted);

        align-self: center;
        color: var(--filters-counter-text);
        font-variant-numeric: tabular-nums;
    }

    .filters {
        --filters-card-width: 17rem;

        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(var(--filters-card-width), 100%), 1fr));
        gap: var(--space-4);
        padding: 0;
        list-style: none;
    }

    .filters li {
        display: grid;
        min-width: 0;
    }

    .delete-name {
        overflow-wrap: anywhere;
    }
</style>
