<script lang="ts">
    import Check from "~icons/ph/check-bold";
    import ChevronsUpDown from "~icons/ph/caret-up-down-bold";
    import Server from "~icons/ph/hard-drives-bold";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import GuildIcon from "#lib/components/discord/guild-icon.svelte";
    import Menu from "#lib/components/ui/menu.svelte";
    import MenuItem from "#lib/components/ui/menu-item.svelte";
    import type { GuildView } from "#lib/models/index.ts";

    type Props = {
        guild: GuildView;
        guilds: GuildView[];
    };

    let { guild, guilds }: Props = $props();

    // same subpage on the other server
    const subpage = $derived(
        page.url.pathname.slice(resolve("/configuration/[guildId]", { guildId: guild.id }).length),
    );
</script>

{#snippet identity(entry: GuildView)}
    <GuildIcon guild={entry} />
    <span class="name">{entry.name}</span>
{/snippet}

<Menu label="Server: {guild.name}" fill>
    {#snippet trigger()}
        <span class="trigger">
            {@render identity(guild)}
            <ChevronsUpDown aria-hidden="true" />
        </span>
    {/snippet}

    <MenuItem href="{resolve('/configuration')}?all" muted>
        <span class="slot"><Server aria-hidden="true" /></span>
        All servers
    </MenuItem>
    {#each guilds as entry (entry.id)}
        <MenuItem
            href={resolve("/configuration/[guildId]", { guildId: entry.id }) + subpage}
            current={entry.id === guild.id}
        >
            {@render identity(entry)}
            {#if entry.id === guild.id}
                <span class="check"><Check aria-hidden="true" /></span>
            {/if}
        </MenuItem>
    {/each}
</Menu>

<style>
    .trigger {
        --guild-menu-bg: var(--color-frame-control);
        --guild-menu-bg-hover: var(--color-frame-control-hover);
        --guild-menu-border: var(--color-frame-border);
        --guild-menu-shadow: var(--shadow-resting);
        --guild-menu-radius: var(--radius-l);
        --guild-menu-height: calc(var(--size-control-m) + var(--space-2));
        --guild-menu-chevron-text: var(--color-text-muted);
        --guild-menu-chevron-size: var(--size-icon-m);

        display: flex;
        flex: 1;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        min-height: var(--guild-menu-height);
        /* the icon lines up with the ones of the nav below */
        padding: 0 calc(var(--space-3) - var(--border-width)) 0 calc(var(--space-4) - var(--border-width));
        border: var(--border-width) solid var(--guild-menu-border);
        border-radius: var(--guild-menu-radius);
        background: var(--guild-menu-bg);
        box-shadow: var(--guild-menu-shadow);
        font-weight: var(--font-weight-medium);
        line-height: var(--line-height-tight);
    }

    :global(.menu-trigger:is(:hover, [data-state="open"])) .trigger {
        background: var(--guild-menu-bg-hover);
    }

    .trigger > :global(svg) {
        flex-shrink: 0;
        width: var(--guild-menu-chevron-size);
        height: var(--guild-menu-chevron-size);
        color: var(--guild-menu-chevron-text);
    }

    /* also in the list, which is rendered in a portal */
    .trigger,
    :global(.menu-item) {
        --guild-icon-size: var(--size-icon-l);
        --guild-icon-text: var(--font-size-xs);
    }

    /* the normal color is too close to the one of the button */
    .trigger {
        --guild-icon-bg: var(--color-frame-border);
    }

    /* as wide as the icons below it */
    .slot {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--guild-icon-size);
        height: var(--guild-icon-size);
    }

    .check {
        display: inline-flex;
        flex-shrink: 0;
        color: var(--color-selected);
    }

    .name {
        flex: 1;
        min-width: 0;
        /* room for letters like g */
        padding-block: var(--space-1);
        overflow: hidden;
        text-align: start;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
</style>
