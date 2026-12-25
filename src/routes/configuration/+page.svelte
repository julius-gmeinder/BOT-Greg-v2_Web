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

    const missing = $derived(data.guilds.some((guild) => guild.inviteUrl));
</script>

<SiteHeader profile={data.profile} theme={data.theme} />
<Island>
    <div class="overview">
        <PageHeader title="Your servers" description="Choose the server you want to set up.">
            {#snippet actions()}
                {#if missing}
                    <Button onclick={() => refreshAll()}>
                        <RotateCw aria-hidden="true" />
                        Refresh
                    </Button>
                {/if}
            {/snippet}
        </PageHeader>

        {#if data.guilds.length}
            <ul class="guilds">
                {#each data.guilds as guild (guild.id)}
                    <li><GuildCard {guild} inviteUrl={guild.inviteUrl} /></li>
                {/each}
            </ul>
        {:else}
            <div class="empty">
                <p>You are not an admin of any Discord server, so there is nothing to set up yet.</p>
                <p>Create a server or ask for admin rights, then invite Greg.</p>
                <Button variant="primary" icon={ExternalLink} href={data.inviteUrl} target="_blank" rel="noreferrer">
                    Invite Greg
                </Button>
            </div>
        {/if}
    </div>
</Island>

<style>
    .overview {
        --overview-gap: var(--space-5);
        --overview-card-min: 16rem;

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--overview-gap);
        max-width: var(--size-content);
        margin: 0 auto;
        padding: var(--space-6) var(--space-4);
    }

    .guilds {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(var(--overview-card-min), 100%), 1fr));
        gap: var(--space-4);
    }

    .guilds li {
        display: grid;
        min-width: 0;
    }

    .empty {
        display: grid;
        justify-items: start;
        gap: var(--space-3);
    }
</style>
