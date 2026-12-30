<!-- one thing inside of a landing-section: title, text and whatever belongs to it, all below each other -->
<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        title?: string;
        text: Snippet;
        // examples, a button
        children?: Snippet;
    };

    let { title, text, children }: Props = $props();
</script>

<div class="landing-part">
    {#if title}
        <h3>{title}</h3>
    {/if}
    <p>{@render text()}</p>
    {#if children}
        <div class="extra">{@render children()}</div>
    {/if}
</div>

<style>
    .landing-part {
        --landing-part-gap: var(--space-2);
        --landing-part-title-size: var(--font-size-xl);
        --landing-part-text: var(--color-text-muted);
        --landing-part-text-size: var(--font-size-l);

        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--landing-part-gap);
        /* half of the space to the next part belongs to each of them, so there is no hole in the hover or the line */
        padding: calc(var(--landing-section-gap) / 2) 0 calc(var(--landing-section-gap) / 2)
            var(--landing-section-indent);
    }

    /* the line ends a little after the text */
    .landing-part:first-child {
        padding-top: var(--landing-section-line-overhang);
    }

    .landing-part:last-child {
        padding-bottom: var(--landing-section-line-overhang);
    }

    /* the piece of the line in landing-section next to this part. Grows out of its middle and goes back into it */
    .landing-part::before {
        content: "";
        position: absolute;
        inset: 0 auto 0 0;
        width: var(--landing-section-line-width);
        background: currentColor;
        scale: 1 0;
        transition: scale var(--duration-swoosh) var(--easing);
    }

    .landing-part:has(:focus-visible)::before {
        scale: 1 1;
    }

    /* not on touch, there the hover stays after a tap */
    @media (hover: hover) {
        .landing-part:hover::before {
            scale: 1 1;
        }
    }

    h3 {
        font-size: var(--landing-part-title-size);
    }

    p {
        color: var(--landing-part-text);
        font-size: var(--landing-part-text-size);
    }

    .extra {
        margin-top: var(--space-2);
    }
</style>
