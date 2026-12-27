<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import RotateCw from "@lucide/svelte/icons/rotate-cw";
    import { refreshAll } from "$app/navigation";
    import GuildCard from "#lib/components/guild-card.svelte";
    import Island from "#lib/components/island.svelte";
    import PageHeader from "#lib/components/page-header.svelte";
    import SiteHeader from "#lib/components/site-header.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    const ready = $derived(data.guilds.filter((guild) => !guild.inviteUrl));
    const missing = $derived(data.guilds.filter((guild) => guild.inviteUrl));
</script>

<SiteHeader profile={data.profile} theme={data.theme} />
<Island>
    <div class="overview">
        <PageHeader title="Your servers">
            {#snippet actions()}
                {#if missing.length}
                    <Button icon={RotateCw} onclick={() => refreshAll()}>Refresh</Button>
                {/if}
            {/snippet}
        </PageHeader>

        {#if ready.length}
            <ul class="guilds ready">
                {#each ready as guild (guild.id)}
                    <li><GuildCard {guild} /></li>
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
        /* three columns at the full width */
        --overview-card-min: 16rem;
        /* two, the bigger button leaves too little space for the name in three */
        --overview-card-min-ready: 22rem;

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--overview-gap);
        max-width: var(--size-content);
        margin: 0 auto;
        padding: var(--space-7) var(--space-4);
    }

    .guilds {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(var(--overview-card-min), 100%), 1fr));
        gap: var(--space-3);
    }

    .ready {
        --overview-card-min: var(--overview-card-min-ready);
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
