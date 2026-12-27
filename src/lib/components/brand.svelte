<script lang="ts">
    import { resolve } from "$app/paths";
    import icon from "#lib/assets/icon.svg";
</script>

<a class="brand" href={resolve("/(marketing)")}>
    <!-- the icon is a black shape, as a mask it takes the text color in both themes -->
    <span class="mark" style:mask-image={`url("${icon}")`} aria-hidden="true"></span>
    <span>Bot Greg</span>
</a>

<style>
    .brand {
        --brand-gap: var(--space-3);
        --brand-text: var(--color-text);
        --brand-mark: var(--color-text);
        --brand-mark-size: calc(var(--size-icon-l) * 1.2);
        --brand-size: calc(var(--font-size-l) * 1.2);

        display: inline-flex;
        align-items: center;
        gap: var(--brand-gap);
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

    .mark {
        flex-shrink: 0;
        width: var(--brand-mark-size);
        height: calc(var(--brand-mark-size) * 1.3);
        background: var(--brand-mark);
        mask-size: contain;
        mask-position: center;
        mask-repeat: no-repeat;
    }

    @media (min-width: 52rem) {
        .brand {
            --brand-gap: var(--space-4);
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
