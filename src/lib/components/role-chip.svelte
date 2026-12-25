<script lang="ts">
    import Badge from "#lib/components/ui/badge.svelte";

    type Props = {
        name: string;
        // 0 = no color
        color: number;
        // the role does not exist in discord anymore
        missing?: boolean;
    };

    let { name, color, missing = false }: Props = $props();

    const hex = $derived(color ? `#${color.toString(16).padStart(6, "0")}` : undefined);
</script>

<span class="role-chip">
    <span class={["dot", { missing }]} style:--role-chip-dot-color={hex} aria-hidden="true"></span>
    <span class="name">{name}</span>
    {#if missing}
        <Badge variant="danger">missing</Badge>
    {/if}
</span>

<style>
    .role-chip {
        --role-chip-gap: var(--space-2);
        --role-chip-dot-size: var(--space-3);
        --role-chip-dot-color: var(--color-text-muted);

        display: inline-flex;
        align-items: center;
        gap: var(--role-chip-gap);
        min-width: 0;
    }

    .dot {
        flex-shrink: 0;
        width: var(--role-chip-dot-size);
        height: var(--role-chip-dot-size);
        border-radius: var(--radius-round);
        background: var(--role-chip-dot-color);
    }

    .dot.missing {
        border: var(--border-width) dashed var(--color-danger);
        background: transparent;
    }

    .name {
        min-width: 0;
        overflow-wrap: anywhere;
    }
</style>
