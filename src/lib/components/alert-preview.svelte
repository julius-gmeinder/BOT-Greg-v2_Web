<!--
    One example match in all the messages the bot sends about it: start, delay, result. Built after BuildAlertContainer
    of the bot (mentions, title, description, details, event, format, links). Has the colors of discord and not the ones
    of the website. Goes on by itself until somebody picks a message.
-->
<script lang="ts">
    import Check from "@lucide/svelte/icons/check";
    import { onMount } from "svelte";
    import live from "#lib/assets/live.gif";
    import logo from "#lib/assets/logo.svg";
    import ancient from "#lib/assets/maps/ancient.png";
    import cache from "#lib/assets/maps/cache.png";
    import dust2 from "#lib/assets/maps/dust2.png";
    import inferno from "#lib/assets/maps/inferno.png";
    import greenThree from "#lib/assets/numbers/green/03.png";
    import redOne from "#lib/assets/numbers/red/01.png";
    import kick from "#lib/assets/streams/kick.png";
    import twitch from "#lib/assets/streams/twitch.png";
    import youtube from "#lib/assets/streams/youtube.png";
    import versus from "#lib/assets/versus.png";
    import RoleMention from "#lib/components/role-mention.svelte";

    // the color Greg gives his roles
    const roleColor = 0xfbac18;
    const alerts = [
        { type: "start", label: "Match start", time: "11:25", roles: ["🔴 Alerts", "⭕ Alerts: S-Tier"] },
        { type: "delay", label: "Delay", time: "11:35", roles: [] },
        {
            type: "result",
            label: "Result",
            time: "15:50",
            roles: ["🔴 Alerts", "⭕ Alerts: S-Tier"],
        },
    ];
    const streams = [
        { platform: "Twitch", icon: twitch },
        { platform: "YouTube", icon: youtube },
        { platform: "Kick", icon: kick },
    ];
    const maps = [
        { name: "Dust II", icon: dust2, score: "13 - 5" },
        { name: "Ancient", icon: ancient, score: "13 - 7" },
        { name: "Inferno", icon: inferno, score: "8 - 13" },
        { name: "Cache", icon: cache, score: "13 - 4" },
    ];

    let current = $state(0);
    let playing = $state(false);

    // not before, the end of the first bar would be missed without javascript
    onMount(() => {
        playing = true;
    });

    function pick(index: number) {
        current = index;
        playing = false;
    }

    // the bar is the timer, so pausing it in css pauses the slideshow too
    function next() {
        current = (current + 1) % alerts.length;
    }
</script>

{#snippet emoji(src: string, alt = "")}
    <img class="emoji" {src} {alt} width="20" height="20" />
{/snippet}

<figure class="preview" aria-label="Examples of the messages Greg sends in Discord">
    <img class="avatar" src={logo} alt="" width="40" height="40" />
    <div class="body">
        <div class="header">
            <p class="author">
                <span class="name">BOT Greg</span>
                <span class="tag"><Check aria-hidden="true" />APP</span>
                <span class="sent">13/12/2026 {alerts[current].time}</span>
            </p>
            <div class="picker" role="group" aria-label="Type of message">
                {#each alerts as { type, label }, index (type)}
                    <button
                        type="button"
                        aria-label={label}
                        aria-pressed={index === current}
                        onclick={() => pick(index)}
                    >
                        <span class="track">
                            <span class={["bar", { playing: playing && index === current }]} onanimationend={next}
                            ></span>
                        </span>
                    </button>
                {/each}
            </div>
        </div>
        <!-- all in the same cell, so the page below does not move when the height changes -->
        <div class="slides">
            {#each alerts as { type, time, roles }, index (type)}
                <div class={["container", type, { current: index === current }]}>
                    <div>
                        {#if roles.length}
                            <p class="roles">
                                {#each roles as name (name)}
                                    <RoleMention {name} color={roleColor} />
                                {/each}
                            </p>
                        {/if}
                        <p class="teams">
                            {#if type === "result"}
                                FURIA {@render emoji(greenThree, "3")} - {@render emoji(redOne, "1")} Natus Vincere
                            {:else}
                                FURIA {@render emoji(versus, "vs")} Natus Vincere
                                {#if type === "delay"}delayed{/if}
                            {/if}
                        </p>
                        {#if type === "result"}
                            <p>🏆 FURIA won the match</p>
                        {:else}
                            <p>
                                {@render emoji(live)} Live
                                <strong class="time">{type === "delay" ? "in 25 minutes" : "in 5 minutes"}</strong>
                            </p>
                        {/if}
                    </div>
                    {#if type === "start"}
                        <ul class="details">
                            {#each streams as { platform, icon } (platform)}
                                <li>{@render emoji(icon, platform)} <span class="link">PGL</span></li>
                            {/each}
                        </ul>
                    {:else if type === "result"}
                        <ul class="details">
                            {#each maps as { name, icon, score } (name)}
                                <li>{@render emoji(icon)} {name} <strong>{score}</strong></li>
                            {/each}
                        </ul>
                    {/if}
                    <div>
                        <p>PGL Major Singapore 2026</p>
                        <p class="small">Major · Results · Bo5 (Offline)</p>
                    </div>
                    <p><strong class="link">HLTV</strong> · <strong class="link">Liquipedia</strong></p>
                    <p class="small">
                        <span class="time">13 December 2026 {time}</span> · Powered by Liquipedia
                    </p>
                </div>
            {/each}
        </div>
    </div>
</figure>

<style>
    .preview {
        /* taken from discord, light and dark theme */
        --alert-preview-bg: light-dark(#ffffff, #242429);
        --alert-preview-border: light-dark(#dcdce0, #323237);
        --alert-preview-text: light-dark(#2f3035, #efeff1);
        --alert-preview-text-muted: light-dark(#5c5d67, #abacb2);
        --alert-preview-time-bg: light-dark(#e9e9ec, #36363c);
        --alert-preview-link: light-dark(#0067d6, #4d96ee);
        --alert-preview-tag-bg: #5865f2;
        --alert-preview-tag-text: #ffffff;
        /* amber is not readable on white */
        --alert-preview-name: light-dark(var(--amber-800), var(--amber-500));
        /* the colors of the bot, see its colorUtils */
        --alert-preview-accent-start: var(--amber-500);
        --alert-preview-accent-delay: #fb5518;
        --alert-preview-accent-result: #acfb18;
        --alert-preview-avatar-size: 2.5rem;
        --alert-preview-emoji-size: 1.375em;
        --alert-preview-chip-padding: 0.125rem;
        --alert-preview-check-width: 4;
        --alert-preview-line-height: 1.375;
        --alert-preview-duration: 6s;
        --alert-preview-dot-size: 0.375rem;
        --alert-preview-dot-space: var(--space-1);
        --alert-preview-pill-width: var(--space-5);
        --alert-preview-dot-bg: light-dark(var(--stone-300), var(--stone-750));
        --alert-preview-dot-bg-hover: var(--color-border-hover);
        --alert-preview-timer: light-dark(var(--stone-500), var(--stone-600));

        display: flex;
        gap: var(--space-4);
        min-width: 0;
        color: var(--alert-preview-text);
        line-height: var(--alert-preview-line-height);
    }

    .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
    }

    .picker {
        display: flex;
        flex-shrink: 0;
        /* the space around the dots is only there to hit them, it does not move anything */
        margin: calc(var(--size-hit) / -2) calc(var(--alert-preview-dot-space) * -1);
    }

    button {
        display: grid;
        align-items: center;
        height: var(--size-hit);
        padding: 0 var(--alert-preview-dot-space);
        border: 0;
        background: none;
        cursor: pointer;
    }

    .track {
        overflow: hidden;
        width: var(--alert-preview-dot-size);
        height: var(--alert-preview-dot-size);
        border-radius: var(--radius-round);
        background: var(--alert-preview-dot-bg);
        transition: width var(--duration-normal) var(--easing);
    }

    button[aria-pressed="true"] .track {
        width: var(--alert-preview-pill-width);
    }

    button:hover .track {
        background: var(--alert-preview-dot-bg-hover);
    }

    .bar {
        display: block;
        height: 100%;
        background: var(--alert-preview-timer);
        transform-origin: left;
        scale: 0 1;
    }

    button[aria-pressed="true"] .bar {
        scale: 1 1;
    }

    .bar.playing {
        animation: fill var(--alert-preview-duration) linear;
    }

    @keyframes fill {
        from {
            scale: 0 1;
        }
    }

    /* time to read. Not on touch, there the hover stays after a tap */
    @media (hover: hover) {
        .preview:hover .bar {
            animation-play-state: paused;
        }
    }

    .preview:has(:focus-visible) .bar {
        animation-play-state: paused;
    }

    /* base.css only shortens animations, this one would rush through the messages */
    @media (prefers-reduced-motion: reduce) {
        .bar.playing {
            animation: none;
        }
    }

    .avatar {
        flex-shrink: 0;
        width: var(--alert-preview-avatar-size);
        height: var(--alert-preview-avatar-size);
        border-radius: var(--radius-round);
    }

    .body {
        display: grid;
        flex: 1;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-1);
        min-width: 0;
    }

    .author {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: var(--space-1);
    }

    .name {
        color: var(--alert-preview-name);
        font-weight: var(--font-weight-medium);
    }

    .tag {
        display: inline-flex;
        align-items: center;
        gap: var(--alert-preview-chip-padding);
        padding: 0 var(--space-1);
        border-radius: var(--radius-s);
        background: var(--alert-preview-tag-bg);
        color: var(--alert-preview-tag-text);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-semibold);
    }

    .tag :global(svg) {
        width: var(--font-size-xs);
        height: var(--font-size-xs);
        stroke-width: var(--alert-preview-check-width);
    }

    .sent {
        margin-left: var(--space-1);
        color: var(--alert-preview-text-muted);
        font-size: var(--font-size-xs);
    }

    /* no space for it next to the dots, and the message has it at the bottom too */
    @media (width < 28rem) {
        .sent {
            display: none;
        }
    }

    .slides {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
    }

    .container {
        display: grid;
        grid-area: 1 / 1;
        grid-template-columns: minmax(0, 1fr);
        /* the blocks are separated by an empty line */
        gap: 1lh;
        padding: var(--space-4);
        border: var(--border-width) solid var(--alert-preview-border);
        border-left: var(--space-1) solid var(--alert-preview-accent);
        border-radius: var(--radius-l);
        background: var(--alert-preview-bg);
        overflow-wrap: anywhere;
    }

    .container:not(.current) {
        visibility: hidden;
        opacity: 0;
        translate: 0 var(--space-2);
    }

    /* only the new one moves, like a message that just came in */
    .current {
        transition:
            opacity var(--duration-normal) var(--easing),
            translate var(--duration-normal) var(--easing);
    }

    .start {
        --alert-preview-accent: var(--alert-preview-accent-start);
    }

    .delay {
        --alert-preview-accent: var(--alert-preview-accent-delay);
    }

    .result {
        --alert-preview-accent: var(--alert-preview-accent-result);
    }

    .roles {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
    }

    .teams {
        margin-bottom: var(--space-2);
        font-size: var(--font-size-l);
        font-weight: var(--font-weight-bold);
    }

    .roles + .teams {
        margin-top: var(--space-3);
    }

    .emoji {
        display: inline-block;
        width: var(--alert-preview-emoji-size);
        height: var(--alert-preview-emoji-size);
        object-fit: contain;
        vertical-align: bottom;
    }

    .time {
        padding: 0 var(--alert-preview-chip-padding);
        border-radius: var(--radius-s);
        background: var(--alert-preview-time-bg);
    }

    .details {
        padding: 0;
        list-style: none;
    }

    .small {
        color: var(--alert-preview-text-muted);
        font-size: var(--font-size-s);
    }

    /* looks like a link in discord, but goes nowhere here */
    .link {
        color: var(--alert-preview-link);
    }
</style>
