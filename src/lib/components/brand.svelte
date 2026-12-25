<script lang="ts">
    import { resolve } from "$app/paths";
    import icon from "#lib/assets/icon.svg";
</script>

<a class="brand" href={resolve("/(marketing)")}>
    <!-- the icon is a black shape, as a mask it takes the text color in both themes -->
    <span class="mark" style:mask-image={`url("${icon}")`} aria-hidden="true"></span>
    <span>GREG</span>
</a>

<style>
    .brand {
        --brand-gap: var(--space-2);
        --brand-text: var(--color-text);
        --brand-mark: var(--color-text);
        --brand-mark-size: var(--size-icon-l);
        --brand-size: var(--font-size-l);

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
    }

    .mark {
        width: var(--brand-mark-size);
        height: calc(var(--brand-mark-size) * 1.3);
        background: var(--brand-mark);
        mask-size: contain;
        mask-position: center;
        mask-repeat: no-repeat;
    }
</style>
