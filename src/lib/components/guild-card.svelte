<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import Button from "#lib/components/ui/button.svelte";

    type Props = {
        guild: { name: string; iconUrl: string | null };
        inviteUrl: string;
    };

    let { guild, inviteUrl }: Props = $props();

    // array, so an emoji does not get cut in half
    const initial = $derived(Array.from(guild.name.trim())[0] ?? "?");
</script>

<!-- a server without greg, quieter than the rows of the others. title, because long names get cut off -->
<div class="guild-card" title={guild.name}>
    {#if guild.iconUrl}
        <img class="icon" src={guild.iconUrl} alt="" width="48" height="48" />
    {:else}
        <span class="icon" aria-hidden="true">{initial}</span>
    {/if}
    <span class="name">{guild.name}</span>
    <Button
        variant="ghost"
        icon={ExternalLink}
        size="s"
        href={inviteUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Invite Greg to {guild.name}"
    >
        Invite
    </Button>
</div>

<style>
    .guild-card {
        --guild-card-border: var(--color-border);
        --guild-card-radius: var(--radius-l);
        --guild-card-padding: var(--space-3);
        --guild-card-gap: var(--space-3);
        --guild-card-icon-size: var(--size-control-s);
        --guild-card-icon-bg: var(--color-surface-active);

        display: flex;
        align-items: center;
        gap: var(--guild-card-gap);
        min-width: 0;
        padding: var(--guild-card-padding);
        border: var(--border-width) solid var(--guild-card-border);
        border-radius: var(--guild-card-radius);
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
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
