<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import { resolve } from "$app/paths";
    import Button from "#lib/components/ui/button.svelte";
    import Card from "#lib/components/ui/card.svelte";

    type Props = {
        guild: { id: string; name: string; iconUrl: string | null };
        // set if greg is not on the server yet
        inviteUrl?: string;
    };

    let { guild, inviteUrl }: Props = $props();

    // array, so an emoji does not get cut in half
    const initial = $derived(Array.from(guild.name.trim())[0] ?? "?");
</script>

{#snippet identity()}
    <span class="guild">
        {#if guild.iconUrl}
            <img class="icon" src={guild.iconUrl} alt="" width="48" height="48" />
        {:else}
            <span class="icon" aria-hidden="true">{initial}</span>
        {/if}
        <span class="name">{guild.name}</span>
    </span>
{/snippet}

{#if inviteUrl}
    <Card>
        <div class="stack">
            {@render identity()}
            <Button href={inviteUrl} target="_blank" rel="noreferrer" aria-label="Invite Greg to {guild.name}">
                <ExternalLink aria-hidden="true" />
                Invite Greg
            </Button>
        </div>
    </Card>
{:else}
    <Card href={resolve("/configuration/[guildId]", { guildId: guild.id })}>
        <div class="stack">
            {@render identity()}
            <span class="open">Configure</span>
        </div>
    </Card>
{/if}

<style>
    .stack {
        display: grid;
        justify-items: start;
        align-content: space-between;
        flex: 1;
        gap: var(--space-3);
    }

    .guild {
        --guild-card-icon-size: var(--size-control-m);
        --guild-card-icon-bg: var(--color-surface-active);
        --guild-card-gap: var(--space-3);

        display: flex;
        flex: 1;
        align-items: center;
        gap: var(--guild-card-gap);
        min-width: 0;
    }

    .icon {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--guild-card-icon-size);
        height: var(--guild-card-icon-size);
        border-radius: var(--radius-round);
        background: var(--guild-card-icon-bg);
        font-weight: var(--font-weight-bold);
    }

    .name {
        min-width: 0;
        font-weight: var(--font-weight-bold);
        overflow-wrap: anywhere;
    }

    .open {
        --guild-card-open-text: var(--color-text-muted);

        color: var(--guild-card-open-text);
        font-size: var(--font-size-s);
    }
</style>
