<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
    import { resolve } from "$app/paths";
    import Button from "#lib/components/ui/button.svelte";

    type Props = {
        guild: { id: string; name: string; iconUrl: string | null };
        // set if greg is not on the server yet
        inviteUrl?: string;
    };

    let { guild, inviteUrl }: Props = $props();

    // array, so an emoji does not get cut in half
    const initial = $derived(Array.from(guild.name.trim())[0] ?? "?");
</script>

<!-- title, because long names get cut off -->
<div class={["guild-card", inviteUrl && "missing"]} title={guild.name}>
    {#if guild.iconUrl}
        <img class="icon" src={guild.iconUrl} alt="" width="48" height="48" />
    {:else}
        <span class="icon" aria-hidden="true">{initial}</span>
    {/if}
    <span class="name">{guild.name}</span>
    {#if inviteUrl}
        <Button
            icon={ExternalLink}
            size="s"
            href={inviteUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Invite Greg to {guild.name}"
        >
            Invite
        </Button>
    {:else}
        <Button
            variant="primary"
            icon={SlidersHorizontal}
            size="s"
            href={resolve("/configuration/[guildId]", { guildId: guild.id })}
            aria-label="Configure {guild.name}"
        >
            Configure
        </Button>
    {/if}
</div>

<style>
    .guild-card {
        --guild-card-bg: var(--color-surface);
        --guild-card-border: var(--color-border);
        --guild-card-radius: var(--radius-l);
        --guild-card-padding: var(--space-3);
        --guild-card-gap: var(--space-3);
        --guild-card-name-weight: var(--font-weight-semibold);
        --guild-card-icon-size: var(--size-control-s);
        --guild-card-icon-bg: var(--color-surface-active);

        display: flex;
        align-items: center;
        gap: var(--guild-card-gap);
        min-width: 0;
        padding: var(--guild-card-padding);
        border: var(--border-width) solid var(--guild-card-border);
        border-radius: var(--guild-card-radius);
        background: var(--guild-card-bg);
    }

    /* same size, but quieter than the servers that are ready */
    .missing {
        --guild-card-bg: transparent;
        --guild-card-name-weight: var(--font-weight-regular);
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
        font-size: var(--font-size-s);
        font-weight: var(--font-weight-bold);
    }

    .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        font-weight: var(--guild-card-name-weight);
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
