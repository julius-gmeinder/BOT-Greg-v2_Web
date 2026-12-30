<script lang="ts">
    import { enhance } from "$app/forms";
    import Plus from "~icons/ph/plus-bold";
    import { submitAction } from "#lib/components/config/submit-action.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Combobox from "#lib/components/ui/combobox.svelte";
    import Select from "#lib/components/ui/select.svelte";
    import type { Suggestion } from "#lib/models/index.ts";
    import { buildFilterTitle, tierNames } from "#lib/utils/filter.ts";

    type Props = {
        // after the filter got added
        ondone: () => void;
    };

    let { ondone }: Props = $props();

    // select items can not have an empty value
    const any = "any";

    const tierOptions = [
        { value: any, label: "Any tier" },
        // tier 0 is Major, there is nothing higher
        ...tierNames.map((name, tier) => ({ value: String(tier), label: tier === 0 ? name : `${name} or higher` }))
    ];
    const vrsOptions = [
        { value: any, label: "Any rank" },
        ...[5, 10, 20, 30, 50, 100].map(rank => ({ value: String(rank), label: `Top ${rank}` }))
    ];
    const coverageOptions = [
        { value: any, label: "Doesnt matter" },
        { value: "true", label: "Covered by HLTV" },
        { value: "false", label: "Not covered by HLTV" }
    ];

    let team = $state("");
    let event = $state("");
    let tier = $state(any);
    let rank = $state(any);
    let coverage = $state(any);
    let adding = $state(false);

    const fields = $derived({
        eventTier: tier === any ? "" : tier,
        vrsRank: rank === any ? "" : rank,
        hltvCoverage: coverage === any ? "" : coverage
    });
    const empty = $derived(!team && !event && Object.values(fields).every(value => value === ""));
    const preview = $derived(
        buildFilterTitle({
            team: team || null,
            event: event || null,
            eventTier: fields.eventTier === "" ? null : Number(fields.eventTier),
            vrsRank: fields.vrsRank === "" ? null : Number(fields.vrsRank),
            hltvCoverage: fields.hltvCoverage === "" ? null : fields.hltvCoverage === "true"
        })
    );

    async function load(type: "teams" | "events", query: string): Promise<Suggestion[]> {
        const res = await fetch(`/configuration/suggestions?${new URLSearchParams({ type, q: query })}`);

        if (!res.ok) {
            throw new Error(`suggestions answered ${res.status}`);
        }

        return (await res.json()) as Suggestion[];
    }
</script>

<form
    class="filter-form"
    method="POST"
    action="?/add"
    {@attach enhance(
        submitAction({
            success: "Filter added",
            onstart: () => (adding = true),
            onend: () => (adding = false),
            ondone: () => ondone()
        })
    )}
>
    <Combobox bind:value={team} load={(query: string) => load("teams", query)} label="Team" name="team" />
    <Combobox bind:value={event} load={(query: string) => load("events", query)} label="Event" name="event" />
    <Select bind:value={tier} options={tierOptions} label="Event tier" />
    <Select bind:value={rank} options={vrsOptions} label="VRS rank of both teams" />
    <Select bind:value={coverage} options={coverageOptions} label="HLTV coverage" />

    {#each Object.entries(fields) as [name, value] (name)}
        <input type="hidden" {name} {value} />
    {/each}

    <div class="submit">
        <div class="preview" role="status">
            <p class="preview-label">New filter</p>
            <p class={["preview-name", { empty }]}>{empty ? "Set at least one property" : preview}</p>
        </div>
        <Button type="submit" variant="primary" icon={Plus} disabled={empty} loading={adding}>Add filter</Button>
    </div>
</form>

<style>
    .filter-form {
        --filter-form-label-text: var(--color-text-muted);
        --filter-form-label-size: var(--font-size-s);
        --filter-form-name-weight: var(--font-weight-semibold);
        --filter-form-empty-text: var(--color-text-muted);

        display: grid;
        gap: var(--space-4);
        min-width: 0;
    }

    .submit {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        margin-top: var(--space-2);
    }

    .submit > :global(.button) {
        flex-shrink: 0;
    }

    /* label and value like the changes in the save dialog */
    .preview {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .preview-label {
        color: var(--filter-form-label-text);
        font-size: var(--filter-form-label-size);
    }

    .preview-name {
        font-weight: var(--filter-form-name-weight);
    }

    .preview-name.empty {
        color: var(--filter-form-empty-text);
        font-weight: inherit;
    }
</style>
