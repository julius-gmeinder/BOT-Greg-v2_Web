<!-- if one of the alerts is on, where it goes and what comes next -->
<script lang="ts">
    import Bell from "~icons/ph/bell-bold";
    import BellOff from "~icons/ph/bell-slash-bold";
    import Pause from "~icons/ph/pause-bold";
    import ChannelMention from "#lib/components/discord/channel-mention.svelte";
    import NextMatch from "#lib/components/config/next-match.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import type { MatchPreview } from "#lib/models/index.ts";
    import type { AlertState } from "#lib/server/guild-summary.ts";

    type Props = {
        alert: "match" | "result";
        state: AlertState;
        // null = off or deleted in discord
        channel: string | null;
        preview: Promise<MatchPreview | null>;
        href: string;
    };

    let { alert, state, channel, preview, href }: Props = $props();

    const states = {
        on: { text: "On", icon: Bell },
        off: { text: "Off", icon: BellOff },
        paused: { text: "Paused", icon: Pause },
    };
    const status = $derived(states[state]);
    const Icon = $derived(status.icon);
</script>

<Card title={alert === "match" ? "Match alerts" : "Result alerts"} {href}>
    {#snippet actions()}
        <span class={["status", state]}><Icon aria-hidden="true" />{status.text}</span>
    {/snippet}
    <div class="alert-card">
        {#if state === "off"}
            <p class="empty">No channel picked</p>
        {:else}
            <p class="channel"><ChannelMention name={channel} /></p>
        {/if}
        {#if state === "on"}
            <NextMatch {preview} {alert} />
        {/if}
    </div>
</Card>

<style>
    .status {
        /* off: quiet like a tertiary button, but filled */
        --status-bg: var(--color-surface-active);
        --status-text: var(--color-text);
        --status-border: transparent;
        --status-padding: var(--space-1) var(--space-3);
        --status-icon-size: var(--size-icon-s);

        display: inline-flex;
        align-items: center;
        gap: var(--space-1);
        padding: var(--status-padding);
        border: var(--border-width) solid var(--status-border);
        border-radius: var(--radius-round);
        background: var(--status-bg);
        color: var(--status-text);
        font-size: var(--font-size-s);
        font-weight: var(--font-weight-semibold);
        line-height: var(--line-height-tight);
    }

    /* like a primary button */
    .on {
        --status-bg: var(--color-accent);
        --status-text: var(--color-accent-text);
        --status-border: light-dark(transparent, var(--color-accent-border));
    }

    /* blue = the user has to act, like in the server overview */
    .paused {
        --status-bg: var(--color-accent-alt);
        --status-text: var(--color-accent-alt-text);
        --status-border: var(--color-accent-alt-border);
    }

    .status :global(svg) {
        width: var(--status-icon-size);
        height: var(--status-icon-size);
    }

    .alert-card {
        --alert-card-gap: var(--space-4);
        --alert-card-empty-text: var(--color-text-muted);
        --alert-card-empty-size: var(--font-size-s);

        display: grid;
        grid-template-rows: auto 1fr;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--alert-card-gap);
        /* the embeds of both cards end at the same height */
        height: 100%;
        overflow-wrap: anywhere;
    }

    /* no line height around the mention, it would add to the gaps */
    .channel {
        display: flex;
    }

    .empty {
        color: var(--alert-card-empty-text);
        font-size: var(--alert-card-empty-size);
    }
</style>
