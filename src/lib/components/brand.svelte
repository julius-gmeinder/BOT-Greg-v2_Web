<script lang="ts">
    import { resolve } from "$app/paths";
    import icon from "#lib/assets/icon.svg";
    import background from "#lib/assets/logo-background.svg";
</script>

<a class="brand" href={resolve("/(marketing)")}>
    <span class="logo" aria-hidden="true">
        <span class="background"><img src={background} alt="" /></span>
        <!-- the icon is a black shape, as a mask it takes the text color in both themes -->
        <span class="mark" style:mask-image={`url("${icon}")`}></span>
    </span>
    <span class="name">Bot Greg</span>
</a>

<style>
    .brand {
        --brand-gap: var(--space-4);
        --brand-text: var(--color-text);
        --brand-mark: var(--color-text);
        --brand-mark-size: calc(var(--size-icon-l) * 1.2);
        --brand-size: calc(var(--font-size-l) * 1.2);
        --brand-turn: 8s;
        --brand-underline-width: calc(var(--focus-width) * 1.5);
        /* hover switches these: the background spins behind the mark, which is dark in both themes */
        --brand-background-opacity: 0;
        --brand-spin: paused;
        --brand-underline: none;

        display: inline-flex;
        align-items: center;
        gap: var(--brand-gap);
        /* headers stretch it, the hover must not start in the empty space next to the name */
        width: fit-content;
        min-height: var(--size-hit);
        color: var(--brand-text);
        font-family: var(--font-display);
        font-style: var(--font-style-display);
        text-transform: var(--text-transform-display);
        font-size: var(--brand-size);
        font-weight: var(--font-weight-bold);
        text-decoration: none;
        white-space: nowrap;
    }

    .brand:focus-visible {
        --brand-mark: light-dark(var(--color-text), var(--color-frame));
        --brand-background-opacity: 1;
        --brand-spin: running;
        --brand-underline: underline;
    }

    /* not on touch screens, there the hover stays after a tap */
    @media (hover: hover) {
        .brand:hover {
            --brand-mark: light-dark(var(--color-text), var(--color-frame));
            --brand-background-opacity: 1;
            --brand-spin: running;
            --brand-underline: underline;
        }
    }

    .name {
        text-decoration: var(--brand-underline);
        text-decoration-thickness: var(--brand-underline-width);
    }

    /* the mark is 56.6% of the width of its square. The margins pull in the empty space around it,
       only the mark takes up space in the layout and the background overlaps the gap.
       A parent can set --brand-logo-block and --brand-logo-start to 0px, then the background is what lines up */
    .logo {
        --brand-logo-size: calc(var(--brand-mark-size) / 0.566);

        position: relative;
        flex-shrink: 0;
        width: var(--brand-logo-size);
        height: var(--brand-logo-size);
        margin-block: var(--brand-logo-block, calc(var(--brand-logo-size) * -0.133));
        margin-inline: var(--brand-logo-start, calc(var(--brand-logo-size) * -0.199))
            calc(var(--brand-logo-size) * -0.235);
    }

    .background,
    .mark {
        position: absolute;
        inset: 0;
    }

    .background {
        overflow: hidden;
        border-radius: var(--radius-round);
        opacity: var(--brand-background-opacity);
        transition: opacity var(--duration-normal) var(--easing);
    }

    .background img {
        display: block;
        width: 100%;
        height: 100%;
        animation: turn var(--brand-turn) linear infinite var(--brand-spin);
    }

    .mark {
        background: var(--brand-mark);
        transition: background-color var(--duration-normal) var(--easing);
        mask-size: contain;
        mask-position: center;
        mask-repeat: no-repeat;
    }

    @keyframes turn {
        to {
            transform: rotate(1turn);
        }
    }

    @media (min-width: 52rem) {
        .brand {
            --brand-gap: calc(var(--space-4) + var(--space-1));
        }
    }

    /* very small phones: the login button needs the space */
    @media (width < 23rem) {
        .brand {
            --brand-gap: var(--space-2);
            --brand-mark-size: var(--size-icon-l);
            --brand-size: var(--font-size-l);
        }
    }
</style>
