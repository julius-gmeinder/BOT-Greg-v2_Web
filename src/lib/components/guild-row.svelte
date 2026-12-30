<script lang="ts">
    import SlidersHorizontal from "~icons/ph/sliders-horizontal-bold";
    import { resolve } from "$app/paths";
    import Button from "#lib/components/ui/button.svelte";
    import type { GuildSummary } from "#lib/server/guild-summary.ts";

    type Props = {
        guild: { id: string; name: string; iconUrl: string | null };
        // null = could not be loaded
        summary?: GuildSummary | null;
    };

    let { guild, summary }: Props = $props();

    // array, so an emoji does not get cut in half
    const initial = $derived(Array.from(guild.name.trim())[0] ?? "?");
    const status = $derived(summary ? getStatus(summary) : { text: "The status could not be loaded", act: false });

    // act = greg sends nothing until somebody changes that
    function getStatus({ matchAlerts, resultAlerts, filterCount }: GuildSummary) {
        // one setting for both
        if (matchAlerts === "paused" || resultAlerts === "paused") return { text: "Alerts are paused", act: true };
        if (matchAlerts === "off" && resultAlerts === "off") return { text: "No alerts set up yet", act: true };

        const alerts =
            resultAlerts === "off" ? "Only matches" : matchAlerts === "off" ? "Only results" : "Matches and results";
        const filters = filterCount === 0 ? "no filters" : filterCount === 1 ? "1 filter" : `${filterCount} filters`;

        return { text: `${alerts}, ${filters}`, act: false };
    }
</script>

<!-- title, because long names get cut off -->
<div class="guild-row" title={guild.name}>
    {#if guild.iconUrl}
        <img class="icon" src={guild.iconUrl} alt="" width="48" height="48" />
    {:else}
        <span class="icon" aria-hidden="true">{initial}</span>
    {/if}
    <span class="name">{guild.name}</span>
    <span class={["status", { act: status.act }]}>{status.text}</span>
    <span class="action">
        <Button
            variant="primary"
            icon={SlidersHorizontal}
            size="s"
            href={resolve("/configuration/[guildId]", { guildId: guild.id })}
            aria-label="Configure {guild.name}"
        >
            Configure
        </Button>
    </span>
</div>

<style>
    .guild-row {
        --guild-row-bg: var(--color-surface);
        --guild-row-bg-hover: var(--color-surface-raised);
        --guild-row-border: var(--color-border);
        --guild-row-border-hover: var(--color-border-hover);
        --guild-row-shadow: var(--shadow-resting);
        --guild-row-shadow-hover: var(--shadow-raised);
        --guild-row-radius: var(--radius-l);
        --guild-row-padding: var(--space-3) var(--space-4);
        --guild-row-gap: var(--space-4);
        --guild-row-icon-size: var(--size-control-m);
        --guild-row-icon-bg: var(--color-surface-active);
        --guild-row-status: var(--color-text-muted);
        --guild-row-status-act: var(--color-note);
        --guild-row-duration: var(--duration-fast);

        position: relative;
        display: grid;
        grid-template-areas:
            "icon name action"
            "icon status action";
        grid-template-columns: auto minmax(0, 1fr) auto;
        align-items: center;
        column-gap: var(--guild-row-gap);
        padding: var(--guild-row-padding);
        border: var(--border-width) solid var(--guild-row-border);
        border-radius: var(--guild-row-radius);
        background: var(--guild-row-bg);
        box-shadow: var(--guild-row-shadow);
        transition:
            background-color var(--guild-row-duration),
            border-color var(--guild-row-duration),
            box-shadow var(--guild-row-duration);
    }

    .guild-row:hover {
        border-color: var(--guild-row-border-hover);
        background: var(--guild-row-bg-hover);
        box-shadow: var(--guild-row-shadow-hover);
    }

    .icon {
        display: inline-flex;
        grid-area: icon;
        align-items: center;
        justify-content: center;
        width: var(--guild-row-icon-size);
        height: var(--guild-row-icon-size);
        border-radius: var(--radius-round);
        background: var(--guild-row-icon-bg);
        font-weight: var(--font-weight-bold);
    }

    .name {
        grid-area: name;
        overflow: hidden;
        font-weight: var(--font-weight-semibold);
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .status {
        grid-area: status;
        color: var(--guild-row-status);
        font-size: var(--font-size-s);
    }

    .act {
        color: var(--guild-row-status-act);
        font-weight: var(--font-weight-medium);
    }

    .action {
        display: inline-flex;
        grid-area: action;
    }

    /* the whole row is the button, but it stays a single link */
    .action > :global(.button)::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: var(--guild-row-radius);
    }

    @media (min-width: 40rem) {
        .guild-row {
            grid-template-areas: "icon name status action";
            grid-template-columns: auto minmax(0, 1fr) minmax(0, 1fr) auto;
        }
    }
</style>
