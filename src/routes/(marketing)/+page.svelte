<script lang="ts">
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
    import { resolve } from "$app/paths";
    import AlertPreview from "#lib/components/alert-preview.svelte";
    import PageMeta from "#lib/components/page-meta.svelte";
    import { createSlideshow } from "#lib/components/slideshow.svelte.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Code from "#lib/components/ui/code.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // same order as the messages in the preview
    const words = [
        { type: "start", label: "Matches." },
        { type: "delay", label: "Delays." },
        { type: "result", label: "Results." },
    ];
    const slideshow = createSlideshow(words.length);

    // only what the bot can do, see its commands
    const features = [
        {
            title: "Match alerts",
            text: "A message when a CS2 match is about to start, with teams, event, format, streams and links.",
        },
        {
            title: "Delays and results",
            text: "He tells you when a match gets pushed back, and posts the map scores when it is over.",
        },
        {
            title: "Filters",
            text: "By team, event, event tier, VRS rank or HLTV coverage. A match only has to pass one of up to 20.",
        },
        {
            title: "No spoilers",
            text: "Censor results and the score stays hidden until you go looking for it.",
        },
        {
            title: "Roles, if you want them",
            text: "Off by default. Turn them on and people pick what gets them mentioned. Your own roles can be linked.",
        },
        {
            title: "Schedule",
            commands: ["/matches", "/events", "/results"],
            text: "Ask him what is live, what is next and how it ended.",
        },
    ];
</script>

<PageMeta
    title="Greg · CS2 match alerts for Discord"
    description="Greg is a Discord bot that posts CS2 match alerts, delays and results to your server, filtered by team, event, tier or rank."
/>

<div class="landing">
    <section class="intro" aria-labelledby="intro-title">
        <div class="pitch">
            <h1 id="intro-title">
                <span class="topic">CS2 esport alerts</span>
                <span class={["words", { backwards: slideshow.backwards }]}>
                    {#each words as { type, label }, index (type)}
                        <button
                            type="button"
                            class={["word", type]}
                            aria-pressed={index === slideshow.current}
                            onclick={() => slideshow.pick(index)}
                        >
                            {label}
                            <span class="line">
                                <span class={["fill", { playing: slideshow.playing && index === slideshow.current }]}
                                ></span>
                            </span>
                        </button>
                    {/each}
                </span>
            </h1>
            <div class="actions">
                <Button variant="primary" icon={ExternalLink} href={data.inviteUrl} target="_blank" rel="noreferrer">
                    Add to Discord
                </Button>
                <Button variant="secondary" icon={SlidersHorizontal} href={resolve("/configuration")}>Configure</Button>
            </div>
        </div>
        <AlertPreview {slideshow} />
        <a class="scroll-cue" href="#more" aria-label="Scroll down">
            <ChevronDown aria-hidden="true" />
            <ChevronDown aria-hidden="true" />
            <ChevronDown aria-hidden="true" />
        </a>
    </section>

    <section id="more" aria-labelledby="features-title">
        <h2 id="features-title">What he does</h2>
        <dl class="features">
            {#each features as { title, text, commands } (title)}
                <div class="feature">
                    <dt>
                        {title}
                        {#if commands}
                            <span class="commands">
                                {#each commands as command (command)}
                                    <Code>{command}</Code>
                                {/each}
                            </span>
                        {/if}
                    </dt>
                    <dd>{text}</dd>
                </div>
            {/each}
        </dl>
    </section>

    <section aria-labelledby="steps-title">
        <h2 id="steps-title">How it works</h2>
        <ol class="steps">
            <li>
                <h3>Add him</h3>
                <p>Invite Greg to your server. You need the permissions to do that.</p>
            </li>
            <li>
                <h3>Pick a channel</h3>
                <p>
                    Use <Code>/alerts config</Code> or this website. Match and result alerts can go to different channels.
                </p>
            </li>
            <li>
                <h3>Narrow it down</h3>
                <p>You start with HLTV covered matches only. Add your own filters before your members complain.</p>
            </li>
        </ol>
    </section>
</div>

<style>
    .landing {
        --landing-gap: var(--space-8);
        /* wider than other pages, the headline and the message need the space next to each other */
        --landing-width: 74rem;
        --landing-title-size: clamp(var(--font-size-2xl), 7.2cqi, 3.25rem);
        --landing-word-gap: 0.25em;
        --landing-line-height: 0.09em;
        /* the angle of the letters. The ends of the line continue the first letter and the dot down to it */
        --landing-line-skew: -10deg;
        --landing-line-start: -0.03em;
        --landing-line-end: 0.12em;
        --landing-line-track: color-mix(in srgb, currentColor 25%, transparent);
        /* below 52rem the header has two rows */
        --landing-header: calc(var(--space-2) * 2 + var(--size-control-s) + var(--size-control-m));
        --landing-cue-size: var(--space-6);
        --landing-cue-overlap: calc(var(--space-5) * -1);
        --landing-cue-duration: 2s;
        --landing-cue-delay: 160ms;
        --landing-cue-opacity: 0.2;

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--landing-gap);
        width: 100%;
        /* padding and not a max-width, the messages move out to the edge of the island and not further */
        padding: 0 max(var(--space-4), calc((100% - var(--landing-width)) / 2));
        overflow-x: clip;
    }

    /* the whole island, everything else starts below the window */
    .intro {
        display: grid;
        grid-template-rows: auto 1fr auto;
        grid-template-columns: minmax(0, 1fr);
        align-items: center;
        gap: var(--space-5);
        min-height: calc(100svh - var(--landing-header) - var(--space-frame));
        padding: var(--space-5) 0 var(--space-2);
    }

    .scroll-cue {
        display: grid;
        grid-column: 1 / -1;
        justify-self: center;
        padding: var(--space-2) var(--space-4);
        border-radius: var(--radius-l);
        color: var(--color-text-muted);
    }

    .scroll-cue:hover {
        color: var(--color-text);
    }

    .scroll-cue :global(svg) {
        width: var(--landing-cue-size);
        height: var(--landing-cue-size);
        animation: cue var(--landing-cue-duration) var(--easing) infinite;
    }

    .scroll-cue :global(svg + svg) {
        margin-top: var(--landing-cue-overlap);
        animation-delay: var(--landing-cue-delay);
    }

    .scroll-cue :global(svg + svg + svg) {
        animation-delay: calc(var(--landing-cue-delay) * 2);
    }

    /* a light that runs down the arrows, then a break */
    @keyframes cue {
        0%,
        60%,
        100% {
            opacity: var(--landing-cue-opacity);
        }

        20% {
            opacity: 1;
            translate: 0 var(--space-1);
        }
    }

    /* only for the arrow, going to another page must not scroll smoothly. base.css turns it off for reduced motion */
    :global(html:has(.scroll-cue:focus)) {
        scroll-behavior: smooth;
    }

    /* without the animation all of them would stay dim */
    @media (prefers-reduced-motion: reduce) {
        .scroll-cue :global(svg) {
            animation: none;
        }
    }

    .pitch {
        display: grid;
        container-type: inline-size;
        gap: var(--space-7);
    }

    h1 {
        font-size: var(--landing-title-size);
        text-wrap: wrap;
    }

    .topic {
        display: block;
    }

    .words {
        display: flex;
        flex-wrap: wrap;
        column-gap: var(--landing-word-gap);
    }

    .word {
        position: relative;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-transform: inherit;
        cursor: pointer;
        transition: color var(--duration-normal) var(--easing);
    }

    /* not on touch, there the hover stays after a tap */
    @media (hover: hover) {
        .word:hover {
            color: var(--word-hover);
        }
    }

    .word:focus-visible {
        color: var(--word-hover);
    }

    .start {
        --word-hover: var(--color-alert-start-text);
    }

    .delay {
        --word-hover: var(--color-alert-delay-text);
    }

    .result {
        --word-hover: var(--color-alert-result-text);
    }

    /* leaves its word on one side and comes in at the next one from the other, like one line that moves on */
    .line {
        position: absolute;
        inset: 100% var(--landing-line-end) auto var(--landing-line-start);
        overflow: hidden;
        height: var(--landing-line-height);
        background: var(--landing-line-track);
        transform: skewX(var(--landing-line-skew));
        transform-origin: right;
        scale: 0 1;
        transition: scale var(--duration-swoosh) var(--easing);
    }

    .word[aria-pressed="true"] .line {
        transform-origin: left;
        scale: 1 1;
    }

    .backwards .line {
        transform-origin: left;
    }

    .backwards .word[aria-pressed="true"] .line {
        transform-origin: right;
    }

    /* same timer as the bar in the preview */
    .fill {
        display: block;
        height: 100%;
        background: currentColor;
        transform-origin: left;
    }

    .fill.playing {
        animation: fill var(--duration-slide) linear;
        animation-play-state: var(--slideshow-state, running);
    }

    @keyframes fill {
        from {
            scale: 0 1;
        }
    }

    /* time to read. Not on touch, there the hover stays after a tap */
    @media (hover: hover) {
        .intro:has(:global(.preview:hover), .word:hover) {
            --slideshow-state: paused;
        }
    }

    .intro:has(:global(.preview :focus-visible), .word:focus-visible) {
        --slideshow-state: paused;
    }

    @media (prefers-reduced-motion: reduce) {
        .fill.playing {
            animation: none;
        }
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
    }

    h2 {
        margin-bottom: var(--space-5);
    }

    .features {
        display: grid;
        gap: var(--space-6);
    }

    .feature {
        display: grid;
        gap: var(--space-1);
    }

    dt {
        font-family: var(--font-display);
        font-style: var(--font-style-display);
        text-transform: var(--text-transform-display);
        font-weight: var(--font-weight-bold);
    }

    .commands {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
        margin-top: var(--space-1);
    }

    dd,
    .steps p {
        color: var(--color-text-muted);
    }

    .steps {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-6);
        padding: 0;
        counter-reset: step;
        list-style: none;
    }

    .steps li {
        display: grid;
        align-content: start;
        gap: var(--space-2);
        counter-increment: step;
    }

    .steps h3::before {
        content: counter(step) ". ";
    }

    @media (min-width: 40rem) {
        .feature {
            grid-template-columns: 14rem minmax(0, 1fr);
            gap: var(--space-5);
        }

        .steps {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }

    @media (min-width: 52rem) {
        .landing {
            --landing-header: var(--size-site-header);
        }
    }

    @media (min-width: 64rem) {
        .intro {
            grid-template-rows: 1fr auto;
            column-gap: var(--space-7);
            grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
        }
    }
</style>
