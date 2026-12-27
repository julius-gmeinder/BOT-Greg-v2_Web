<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
    import { resolve } from "$app/paths";
    import AlertPreview from "#lib/components/alert-preview.svelte";
    import PageMeta from "#lib/components/page-meta.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Code from "#lib/components/ui/code.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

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
            <h1 id="intro-title">CS2 match alerts. In your Discord.</h1>
            <p>
                Greg watches the schedule so you don't have to. He posts when a match starts, when it is late and how it
                ended. He is not thrilled about it, but he does it.
            </p>
            <div class="actions">
                <Button variant="primary" icon={ExternalLink} href={data.inviteUrl} target="_blank" rel="noreferrer">
                    Add to Discord
                </Button>
                <Button variant="secondary" icon={SlidersHorizontal} href={resolve("/configuration")}>Configure</Button>
            </div>
        </div>
        <AlertPreview />
    </section>

    <section aria-labelledby="features-title">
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

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--landing-gap);
        width: 100%;
        max-width: var(--size-content);
        margin: 0 auto;
        padding: var(--space-7) var(--space-4) 0;
    }

    .intro {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: center;
        gap: var(--space-7);
    }

    .pitch {
        display: grid;
        gap: var(--space-4);
    }

    h1 {
        font-size: var(--font-size-3xl);
    }

    .pitch p {
        color: var(--color-text-muted);
        font-size: var(--font-size-l);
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
        .intro {
            grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        }
    }
</style>
