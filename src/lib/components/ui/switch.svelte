<script lang="ts">
    import { Switch } from "bits-ui";

    type Props = {
        checked: boolean;
        label: string;
        description?: string;
        disabled?: boolean;
        name?: string;
    };

    let { checked = $bindable(), label, description, disabled = false, name }: Props = $props();

    const id = $props.id();
</script>

<div class={["switch", { disabled }]}>
    <div class="text">
        <label class="label" for={id}>{label}</label>
        {#if description}
            <p class="description" id="{id}-description">{description}</p>
        {/if}
    </div>
    <Switch.Root
        {id}
        class="switch-track"
        bind:checked
        {disabled}
        aria-describedby={description ? `${id}-description` : undefined}
    >
        <Switch.Thumb class="switch-thumb" />
    </Switch.Root>
    {#if name}
        <!-- always sent, so "false" arrives too and not just a missing field -->
        <input type="hidden" {name} value={String(checked)} {disabled} />
    {/if}
</div>

<style>
    .switch {
        --switch-gap: var(--space-5);
        --switch-label-text: var(--color-text);
        --switch-label-weight: var(--font-weight-medium);
        --switch-description-text: var(--color-text-muted);
        --switch-description-size: var(--font-size-s);
        --switch-text-gap: var(--space-1);
        --switch-width: 2.75rem;
        --switch-height: 1.5rem;
        --switch-padding: 2px;
        --switch-thumb-size: calc(var(--switch-height) - 2 * var(--switch-padding) - 2 * var(--border-width));
        --switch-track-bg: var(--color-surface-active);
        --switch-track-border: var(--color-border-control);
        --switch-track-bg-checked: var(--color-accent-alt);
        --switch-track-border-checked: var(--color-accent-alt-border);
        --switch-thumb-bg: var(--color-border-control);
        --switch-thumb-bg-checked: var(--color-accent-alt-text);
        --switch-radius: var(--radius-round);
        --switch-hit-offset: calc((var(--size-hit) - var(--switch-height)) / -2);
        --switch-opacity-disabled: var(--opacity-disabled);
        --switch-duration: var(--duration-normal);
        --switch-easing: var(--easing);

        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: var(--switch-gap);
    }

    .disabled {
        opacity: var(--switch-opacity-disabled);
    }

    .text {
        display: grid;
        gap: var(--switch-text-gap);
        min-width: 0;
    }

    .label {
        color: var(--switch-label-text);
        font-weight: var(--switch-label-weight);
        cursor: pointer;
    }

    .disabled .label {
        cursor: not-allowed;
    }

    .description {
        color: var(--switch-description-text);
        font-size: var(--switch-description-size);
    }

    .switch :global(.switch-track) {
        position: relative;
        display: inline-flex;
        flex-shrink: 0;
        width: var(--switch-width);
        height: var(--switch-height);
        padding: var(--switch-padding);
        border: var(--border-width) solid var(--switch-track-border);
        border-radius: var(--switch-radius);
        background: var(--switch-track-bg);
        transition: background-color var(--switch-duration) var(--switch-easing);
    }

    /* bigger hit area than the visible track */
    .switch :global(.switch-track)::after {
        content: "";
        position: absolute;
        inset: var(--switch-hit-offset) 0;
    }

    .switch :global(.switch-track[data-state="checked"]) {
        border-color: var(--switch-track-border-checked);
        background: var(--switch-track-bg-checked);
    }

    .switch :global(.switch-thumb) {
        width: var(--switch-thumb-size);
        height: var(--switch-thumb-size);
        border-radius: var(--switch-radius);
        background: var(--switch-thumb-bg);
        transition: translate var(--switch-duration) var(--switch-easing);
    }

    .switch :global(.switch-thumb[data-state="checked"]) {
        background: var(--switch-thumb-bg-checked);
        translate: calc(var(--switch-width) - var(--switch-height)) 0;
    }
</style>
