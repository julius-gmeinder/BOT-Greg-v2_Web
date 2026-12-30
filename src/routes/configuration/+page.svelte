<script lang="ts">
    import ExternalLink from "~icons/ph/arrow-square-out-bold";
    import RotateCw from "~icons/ph/arrow-clockwise-bold";
    import { refreshAll } from "$app/navigation";
    import GuildCard from "#lib/components/config/guild-card.svelte";
    import GuildRow from "#lib/components/config/guild-row.svelte";
    import Island from "#lib/components/layout/island.svelte";
    import PageHeader from "#lib/components/layout/page-header.svelte";
    import SiteHeader from "#lib/components/layout/site-header.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    let refreshing = $state(false);

    async function refresh() {
        refreshing = true;
        try {
            await refreshAll();
        } finally {
            refreshing = false;
        }
    }

    const ready = $derived(data.guilds.filter((guild) => !guild.inviteUrl));
    const missing = $derived(
        data.guilds.flatMap(({ inviteUrl, ...guild }) => (inviteUrl ? { ...guild, inviteUrl } : [])),
    );
</script>

<SiteHeader profile={data.profile} theme={data.theme} />
<Island>
    <div class="overview">
        <PageHeader title="Your servers">
            {#snippet actions()}
                {#if missing.length}
                    <Button icon={RotateCw} loading={refreshing} onclick={refresh}>Refresh</Button>
                {/if}
            {/snippet}
        </PageHeader>

        {#if ready.length}
            <ul class="rows">
                {#each ready as guild (guild.id)}
                    <li><GuildRow {guild} summary={guild.summary} /></li>
                {/each}
            </ul>
        {:else if missing.length}
            <p class="hint">Greg is not on any of your servers yet. Invite him to one, then refresh.</p>
        {:else}
            <div class="empty">
                <p>You are not an admin of any Discord server, so there is nothing to set up yet.</p>
                <p>Create a server or ask for admin rights, then invite Greg.</p>
                <Button variant="primary" icon={ExternalLink} href={data.inviteUrl} target="_blank" rel="noreferrer">
                    Invite Greg
                </Button>
            </div>
        {/if}

        {#if missing.length}
            <section class="missing" aria-labelledby="missing-title">
                <h2 id="missing-title">Without Greg</h2>
                <ul class="guilds">
                    {#each missing as guild (guild.id)}
                        <li><GuildCard {guild} inviteUrl={guild.inviteUrl} /></li>
                    {/each}
                </ul>
            </section>
        {/if}
    </div>
</Island>

<style>
    .overview {
        --overview-gap: var(--space-5);
        /* two columns at the full width, three cut most names */
        --overview-card-min: 16rem;

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--overview-gap);
        max-width: var(--size-config);
        margin: 0 auto;
        padding: var(--space-7) var(--space-4);
    }

    .guilds {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(var(--overview-card-min), 100%), 1fr));
        gap: var(--space-3);
    }

    .rows {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-2);
    }

    .guilds li {
        min-width: 0;
    }

    .hint {
        color: var(--color-text-muted);
    }

    .missing {
        margin-top: var(--space-4);
    }

    .missing h2 {
        margin-bottom: var(--space-3);
        font-size: var(--font-size-l);
    }

    .empty {
        display: grid;
        justify-items: start;
        gap: var(--space-3);
    }
</style>
