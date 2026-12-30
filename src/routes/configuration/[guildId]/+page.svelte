<script lang="ts">
    import { resolve } from "$app/paths";
    import AlertCard from "#lib/components/config/alert-card.svelte";
    import AttentionCard from "#lib/components/config/attention-card.svelte";
    import PageHeader from "#lib/components/layout/page-header.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import { maxFilters } from "#lib/utils/filter.ts";
    import { maxRoleLinks } from "#lib/utils/role-link.ts";
    import type { PageProps } from "./$types";

    let { data, params }: PageProps = $props();

    const paths = $derived({
        alerts: resolve("/configuration/[guildId]/alerts", { guildId: params.guildId }),
        filters: resolve("/configuration/[guildId]/filters", { guildId: params.guildId }),
        roleLinks: resolve("/configuration/[guildId]/role-links", { guildId: params.guildId }),
        settings: resolve("/configuration/[guildId]/settings", { guildId: params.guildId }),
    });
</script>

<div class="dashboard">
    <PageHeader title="Dashboard" />

    <AttentionCard items={data.status} {paths} />

    <div class="cards two">
        <AlertCard alert="match" {...data.matchAlerts} preview={data.preview} href={paths.alerts} />
        <AlertCard alert="result" {...data.resultAlerts} preview={data.preview} href={paths.alerts} />
    </div>

    <div class="cards three">
        <Card title="Filters" href={paths.filters}>
            {#snippet actions()}
                <Badge>{data.filterCount} / {maxFilters}</Badge>
            {/snippet}
            <p class="note">
                {#await data.preview}
                    Loading matches…
                {:then matches}
                    {#if matches === null}
                        Matches couldnt be loaded
                    {:else}
                        {matches.count === 1 ? "1 match" : `${matches.count} matches`} in the next 24 hours
                    {/if}
                {/await}
            </p>
        </Card>
        <Card title="Role links" href={paths.roleLinks}>
            {#snippet actions()}
                <Badge>{data.roleManagement ? `${data.roleLinkCount} / ${maxRoleLinks}` : "Off"}</Badge>
            {/snippet}
            <p class="note">
                {data.roleManagement ? "Use your own roles" : "Needs role management"}
            </p>
        </Card>
        <Card title="Settings" href={paths.settings}>
            <p class="note">Role management is {data.roleManagement ? "on" : "off"}</p>
        </Card>
    </div>
</div>

<style>
    .dashboard {
        --dashboard-gap: var(--space-4);
        --note-text: var(--color-text-muted);
        --note-size: var(--font-size-s);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dashboard-gap);
        /* the sidebar takes space too, so the width of the window says nothing */
        container-type: inline-size;
    }

    .cards {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--dashboard-gap);
    }

    .note {
        color: var(--note-text);
        font-size: var(--note-size);
    }

    @container (min-width: 36rem) {
        .two {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .three {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }
</style>
