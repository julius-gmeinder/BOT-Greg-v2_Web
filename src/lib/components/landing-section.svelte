<!-- a block of the start page: a big heading with its parts below. Only takes up one side, the other one stays empty -->
<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        id: string;
        title: string;
        side?: "left" | "right";
        children: Snippet;
    };

    let { id, title, side = "left", children }: Props = $props();
</script>

<section {id} class={["landing-section", side]} aria-labelledby="{id}-title">
    <h2 id="{id}-title">{title}</h2>
    <div class="parts">{@render children()}</div>
</section>

<style>
    .landing-section {
        --landing-section-gap: var(--space-6);
        /* from the heading to the text of the parts, the line is in between */
        --landing-section-indent: var(--space-5);
        /* same as the headline at the top, comes from the page */
        --landing-section-title-size: var(--landing-title-size);
        /* same line as below the words at the top */
        --landing-section-line-width: calc(var(--landing-title-size) * 0.09);
        --landing-section-line-track: var(--landing-line-track);
        /* how far the line goes past the text at both ends */
        --landing-section-line-overhang: var(--space-2);

        min-width: 0;
    }

    .landing-section,
    .parts {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
    }

    .landing-section {
        gap: var(--landing-section-gap);
    }

    /* no gap, the parts bring their own space */
    .parts {
        position: relative;
        /* only the line gets longer, the text stays where it is */
        margin-block: calc(var(--landing-section-line-overhang) * -1);
    }

    /* one line along all parts, every part lights up its own piece of it */
    .parts::before {
        content: "";
        position: absolute;
        inset: 0 auto 0 0;
        width: var(--landing-section-line-width);
        background: var(--landing-section-line-track);
    }

    h2 {
        font-size: var(--landing-section-title-size);
    }

    /* same columns as the intro, so the right side lines up with the message in it */
    @media (min-width: 52rem) {
        .landing-section {
            --landing-section-indent: var(--space-6);

            width: calc((100% - var(--space-7)) * 5 / 9);
        }

        .right {
            justify-self: end;
            /* wider by the indent, so it does not take space away from the text */
            width: calc((100% - var(--space-7)) * 4 / 9 + var(--landing-section-indent));
        }
    }
</style>
