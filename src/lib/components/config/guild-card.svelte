<script lang="ts">
    import ExternalLink from "~icons/ph/arrow-square-out-bold";
    import GuildIcon from "#lib/components/discord/guild-icon.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { GuildView } from "#lib/models/index.ts";

    type Props = {
        guild: Pick<GuildView, "name" | "iconUrl">;
        inviteUrl: string;
    };

    let { guild, inviteUrl }: Props = $props();
</script>

<!-- a server without greg, quieter than the rows of the others. title, because long names get cut off -->
<div class="guild-card" title={guild.name}>
    <GuildIcon {guild} />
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
        --guild-icon-size: var(--size-control-s);
        --guild-icon-text: var(--font-size-s);

        display: flex;
        align-items: center;
        gap: var(--guild-card-gap);
        min-width: 0;
        padding: var(--guild-card-padding);
        border: var(--border-width) solid var(--guild-card-border);
        border-radius: var(--guild-card-radius);
    }

    .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
