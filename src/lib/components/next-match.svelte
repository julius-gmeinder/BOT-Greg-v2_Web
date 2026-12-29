<!-- the match greg most likely posts next, as a small version of his embed. alert-preview.svelte has the full one -->
<script lang="ts">
    import liveIcon from "#lib/assets/live.gif";
    import versus from "#lib/assets/versus.png";
    import type { MatchPreview, PreviewMatch } from "#lib/models/index.ts";
    import { formatTimeUntil } from "#lib/utils/relative-time.ts";

    type Props = {
        // null = could not be loaded
        preview: Promise<MatchPreview | null>;
        alert: "match" | "result";
    };

    let { preview, alert }: Props = $props();
</script>

{#snippet embed(match: PreviewMatch, isLive: boolean)}
    <div class={["embed", alert]}>
        <p class="teams">
            {match.teamX}
            <img class="emoji" src={versus} alt="vs" width="20" height="20" />
            {match.teamY}
        </p>
        <p>
            <img class="emoji" src={liveIcon} alt="" width="20" height="20" />
            Live
            <strong class="time">
                {#if isLive}
                    now
                {:else}
                    <time datetime={match.startsAt}>{formatTimeUntil(match.startsAt, Date.now())}</time>
                {/if}
            </strong>
        </p>
        <p class="event">{match.event}</p>
    </div>
{/snippet}

{#await preview}
    <p class="embed empty">Loading matches…</p>
{:then matches}
    {#if matches === null}
        <p class="embed empty">Matches couldnt be loaded</p>
    {:else if alert === "result" && matches.live}
        <!-- nobody knows when a match ends, so the next result is one that is live -->
        {@render embed(matches.live, true)}
    {:else if matches.next}
        {@render embed(matches.next, false)}
    {:else}
        <p class="embed empty">No match in the next 24 hours</p>
    {/if}
{/await}

<style>
    .embed {
        --next-match-accent: var(--color-embed-border);
        --next-match-emoji-size: 1.375em;
        --next-match-chip-padding: 0.125rem;

        display: grid;
        align-content: start;
        gap: var(--space-1);
        min-width: 0;
        padding: var(--space-3);
        border: var(--border-width) solid var(--color-embed-border);
        border-left: var(--space-1) solid var(--next-match-accent);
        border-radius: var(--radius-l);
        background: var(--color-embed-bg);
        color: var(--color-embed-text);
        font-size: var(--font-size-s);
        overflow-wrap: anywhere;
    }

    /* grey until the card gets hovered, like the sender in alert-preview.svelte */
    .match,
    .result {
        --next-match-accent: var(--color-border-hover);

        transition: border-color var(--duration-normal) var(--easing);
    }

    :global(.card:hover) .match {
        --next-match-accent: var(--color-alert-start);
    }

    :global(.card:hover) .result {
        --next-match-accent: var(--color-alert-result);
    }

    .teams {
        font-size: var(--font-size-m);
        font-weight: var(--font-weight-bold);
    }

    .emoji {
        display: inline-block;
        width: var(--next-match-emoji-size);
        height: var(--next-match-emoji-size);
        object-fit: contain;
        vertical-align: bottom;
        filter: grayscale(1);
        transition: filter var(--duration-normal) var(--easing);
    }

    :global(.card:hover) .emoji {
        filter: none;
    }

    .time {
        padding: 0 var(--next-match-chip-padding);
        border-radius: var(--radius-s);
        background: var(--color-embed-time-bg);
    }

    .event {
        margin-top: var(--space-2);
    }

    .event,
    .empty {
        color: var(--color-embed-text-muted);
    }
</style>
