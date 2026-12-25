<script lang="ts">
    import Switch from "#lib/components/ui/switch.svelte";

    type Props = {
        title: string;
        enabledDesc: string;
        disabledDesc: string;
        checked: boolean;
        onchange: (checked: boolean) => void;
        // e. g. why the setting has no effect right now
        note?: string;
    };

    let { title, enabledDesc, disabledDesc, checked, onchange, note }: Props = $props();
</script>

<div class="setting-row">
    <Switch bind:checked={() => checked, onchange} label={title} description={checked ? enabledDesc : disabledDesc} />
    {#if note}
        <p class="note">{note}</p>
    {/if}
</div>

<style>
    .setting-row {
        --setting-row-padding: var(--space-4);
        --setting-row-note-text: var(--color-warning-text);
        --setting-row-note-size: var(--font-size-s);

        display: grid;
        gap: var(--space-1);
        min-width: 0;
        padding: var(--setting-row-padding) 0;
    }

    .note {
        color: var(--setting-row-note-text);
        font-size: var(--setting-row-note-size);
    }
</style>
