<!-- how much of a limit is used, as high as a button so it can sit next to one -->
<script lang="ts">
    import Tooltip from "#lib/components/ui/tooltip.svelte";

    type Props = {
        used: number;
        max: number;
        // what is counted, e. g. "filters"
        label: string;
    };

    let { used, max, label }: Props = $props();
</script>

<Tooltip text="{used} of {max} {label} used">
    <span class="counter">{used} / {max}</span>
</Tooltip>

<style>
    .counter {
        --counter-bg: light-dark(var(--color-surface-active), var(--color-surface-subtle));
        --counter-text: var(--color-text-muted);
        --counter-height: var(--size-control-m);
        --counter-padding: var(--space-4);
        --counter-radius: var(--radius-m);

        display: inline-flex;
        align-items: center;
        min-height: var(--counter-height);
        padding: 0 var(--counter-padding);
        border-radius: var(--counter-radius);
        background: var(--counter-bg);
        color: var(--counter-text);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }
</style>
