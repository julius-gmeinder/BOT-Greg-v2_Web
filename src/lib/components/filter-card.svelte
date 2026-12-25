<script lang="ts">
    import Trash from "@lucide/svelte/icons/trash-2";
    import Badge from "#lib/components/ui/badge.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import type { FilterProps } from "#lib/models/index.ts";
    import { buildFilterName, getTierName, isDefaultFilter } from "#lib/utils/filter.ts";

    type Props = {
        filter: FilterProps & { role: { name: string; color: number } | "missing" | null };
        ondelete: () => void;
    };

    let { filter, ondelete }: Props = $props();

    const name = $derived(buildFilterName(filter));

    const lines = $derived.by(() => {
        const result: { label: string; value: string }[] = [];
        const { team, event, eventTier, vrsRank, hltvCoverage } = filter;

        if (team !== null) result.push({ label: "Team", value: team });
        if (event !== null) result.push({ label: "Event", value: event });

        // tier 0 is Major
        if (eventTier !== null) {
            const tier = getTierName(eventTier) ?? `Tier ${eventTier}`;
            result.push({ label: "Event tier", value: eventTier === 0 ? tier : `${tier} or higher` });
        }

        if (vrsRank !== null) result.push({ label: "VRS rank", value: `Both teams in the top ${vrsRank}` });
        if (hltvCoverage !== null) result.push({ label: "HLTV", value: hltvCoverage ? "Covered" : "Not covered" });

        return result;
    });

    // 0 = the role has no color
    const color = $derived(
        filter.role !== null && filter.role !== "missing" && filter.role.color !== 0
            ? `#${filter.role.color.toString(16).padStart(6, "0")}`
            : undefined,
    );
</script>

<Card title={name}>
    {#snippet actions()}
        <Button variant="ghost" size="s" aria-label="Delete filter {name}" onclick={ondelete}>
            <Trash aria-hidden="true" size="1rem" />
        </Button>
    {/snippet}

    <dl class="properties">
        {#each lines as line (line.label)}
            <dt>{line.label}</dt>
            <dd>{line.value}</dd>
        {/each}
    </dl>

    {#if isDefaultFilter(filter) || filter.role !== null}
        <div class="meta">
            {#if isDefaultFilter(filter)}
                <Badge>default</Badge>
            {/if}
            {#if filter.role === "missing"}
                <Badge variant="danger">Role missing</Badge>
            {:else if filter.role !== null}
                <span class="role">
                    <span class="dot" style:--filter-card-dot={color} aria-hidden="true"></span>
                    <span class="visually-hidden">Role: </span>
                    <span class="role-name">{filter.role.name}</span>
                </span>
            {/if}
        </div>
    {/if}
</Card>

<style>
    .properties {
        --filter-card-label-text: var(--color-text-muted);
        --filter-card-size: var(--font-size-s);

        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: var(--space-1) var(--space-3);
        font-size: var(--filter-card-size);
    }

    .properties dt {
        color: var(--filter-card-label-text);
    }

    .properties dd {
        overflow-wrap: anywhere;
    }

    .meta {
        --filter-card-role-size: var(--font-size-s);
        --filter-card-dot-size: 0.625rem;

        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-3);
        min-width: 0;
        margin-top: var(--space-3);
        font-size: var(--filter-card-role-size);
    }

    .role {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
    }

    .dot {
        flex-shrink: 0;
        width: var(--filter-card-dot-size);
        height: var(--filter-card-dot-size);
        border-radius: var(--radius-round);
        background: var(--filter-card-dot, var(--color-text-muted));
    }

    .role-name {
        min-width: 0;
        overflow-wrap: anywhere;
    }
</style>
