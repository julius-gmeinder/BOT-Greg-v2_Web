<!-- the icon of a server, or its first letter. A parent can set --guild-icon-size, --guild-icon-bg and --guild-icon-text -->
<script lang="ts">
    import type { GuildView } from "#lib/models/index.ts";

    let { guild }: { guild: Pick<GuildView, "name" | "iconUrl"> } = $props();

    // array, so an emoji does not get cut in half
    const initial = $derived(Array.from(guild.name.trim())[0] ?? "?");
</script>

{#if guild.iconUrl}
    <img class="guild-icon" src={guild.iconUrl} alt="" width="48" height="48" />
{:else}
    <span class="guild-icon" aria-hidden="true">{initial}</span>
{/if}

<style>
    .guild-icon {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--guild-icon-size, var(--size-control-m));
        height: var(--guild-icon-size, var(--size-control-m));
        border-radius: var(--radius-round);
        background: var(--guild-icon-bg, var(--color-surface-active));
        font-size: var(--guild-icon-text, inherit);
        font-weight: var(--font-weight-bold);
    }
</style>
