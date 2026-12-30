<script lang="ts">
    import Info from "~icons/ph/info-bold";
    import Tooltip from "#lib/components/ui/tooltip.svelte";

    type Props = {
        // what the text is about, for screen readers
        label: string;
        text: string;
    };

    let { label, text }: Props = $props();
</script>

<Tooltip {text}>
    <button class="info-tip" type="button" aria-label="About {label}">
        <Info aria-hidden="true" />
    </button>
</Tooltip>

<style>
    .info-tip {
        --info-tip-text: var(--color-text-muted);
        --info-tip-text-hover: var(--color-text);
        --info-tip-size: var(--size-icon-l);
        --info-tip-hit-offset: calc((var(--size-hit) - var(--info-tip-size)) / -2);

        position: relative;
        display: inline-flex;
        flex-shrink: 0;
        border-radius: var(--radius-round);
        color: var(--info-tip-text);
        transition: color var(--duration-fast);
    }

    .info-tip:hover {
        color: var(--info-tip-text-hover);
    }

    /* bigger hit area than the visible icon */
    .info-tip::after {
        content: "";
        position: absolute;
        inset: var(--info-tip-hit-offset);
    }

    .info-tip :global(svg) {
        width: var(--info-tip-size);
        height: var(--info-tip-size);
    }
</style>
