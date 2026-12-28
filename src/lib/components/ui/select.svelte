<script lang="ts">
    import { Select } from "bits-ui";
    import Check from "@lucide/svelte/icons/check";
    import ChevronDown from "@lucide/svelte/icons/chevron-down";
    import type { Snippet } from "svelte";

    type Option = { value: string; label: string; hint?: string; icon?: Snippet };

    type Props = {
        value: string;
        options: Option[];
        label: string;
        placeholder?: string;
        disabled?: boolean;
        name?: string;
        error?: string;
        // replaces the plain label, e. g. with a role mention
        text?: Snippet<[Option]>;
    };

    let {
        value = $bindable(),
        options,
        label,
        placeholder = "Choose one",
        disabled = false,
        name,
        error,
        text,
    }: Props = $props();

    const id = $props.id();

    const selected = $derived(options.find((option) => option.value === value));
    const items = $derived(options.map((option) => ({ value: option.value, label: option.label })));
</script>

{#snippet marker(option: Option)}
    {#if option.icon}
        <span class="select-icon" aria-hidden="true">{@render option.icon()}</span>
    {/if}
{/snippet}

{#snippet labelOf(option: Option)}
    {#if text}{@render text(option)}{:else}{option.label}{/if}
{/snippet}

<div class="select">
    <span class="label" id="{id}-label">{label}</span>
    <Select.Root type="single" bind:value {items} {disabled}>
        <Select.Trigger
            class="select-trigger"
            aria-labelledby="{id}-label {id}-value"
            aria-describedby={error ? `${id}-error` : undefined}
            aria-invalid={error ? true : undefined}
        >
            <span class={["value", { placeholder: !selected }]} id="{id}-value">
                {#if selected}
                    {@render marker(selected)}
                {/if}
                <span class="value-text">
                    {#if selected}{@render labelOf(selected)}{:else}{placeholder}{/if}
                </span>
            </span>
            <span class="chevron" aria-hidden="true"><ChevronDown /></span>
        </Select.Trigger>
        <Select.Portal>
            <Select.Content class="select-content" sideOffset={4} collisionPadding={8}>
                <Select.Viewport class="select-viewport">
                    {#each options as option (option.value)}
                        <Select.Item class="select-item" value={option.value} label={option.label}>
                            {#snippet children({ selected: isSelected })}
                                {@render marker(option)}
                                <span class="select-item-text">
                                    <span>{@render labelOf(option)}</span>
                                    {#if option.hint}
                                        <span class="select-item-hint">{option.hint}</span>
                                    {/if}
                                </span>
                                <span class="select-item-check" aria-hidden="true">
                                    {#if isSelected}<Check />{/if}
                                </span>
                            {/snippet}
                        </Select.Item>
                    {:else}
                        <p class="select-empty">Nothing to choose from</p>
                    {/each}
                </Select.Viewport>
            </Select.Content>
        </Select.Portal>
    </Select.Root>
    {#if name}
        <input type="hidden" {name} {value} {disabled} />
    {/if}
    {#if error}
        <p class="error" id="{id}-error">{error}</p>
    {/if}
</div>

<style>
    /* the list is rendered in a portal, so its vars live on :root */
    :global(:root) {
        --select-content-bg: var(--color-surface);
        --select-content-border: var(--color-border-hover);
        --select-content-radius: var(--radius-l);
        --select-content-shadow: var(--shadow-popup);
        --select-content-max-height: var(--size-popup-max);
        --select-content-padding: var(--space-1);
        --select-item-bg-hover: var(--color-surface-hover);
        --select-item-text: var(--color-text);
        --select-item-hint-text: var(--color-text-muted);
        --select-item-hint-size: var(--font-size-s);
        --select-item-min-height: var(--size-control-m);
        --select-item-padding: var(--space-2) var(--space-3);
        --select-item-radius: var(--radius-s);
        --select-item-gap: var(--space-2);
        --select-icon-size: var(--size-icon-m);
    }

    .select {
        --select-gap: var(--space-2);
        --select-label-weight: var(--font-weight-medium);
        --select-label-size: var(--font-size-s);
        /* the fill shows that it is a control, so the border can be as quiet as the one of a card */
        --select-trigger-bg: var(--color-surface-subtle);
        --select-trigger-bg-hover: var(--color-surface-active);
        --select-trigger-border: var(--color-border);
        --select-trigger-border-error: var(--color-danger);
        --select-trigger-radius: var(--radius-m);
        --select-trigger-height: var(--size-control-m);
        --select-trigger-padding: var(--space-3);
        --select-placeholder-text: var(--color-text-muted);
        --select-error-text: var(--color-danger-text);
        --select-error-size: var(--font-size-s);
        --select-opacity-disabled: var(--opacity-disabled);

        display: grid;
        /* auto columns grow with a long option and would widen the page */
        grid-template-columns: minmax(0, 1fr);
        gap: var(--select-gap);
        min-width: 0;
    }

    .label {
        font-size: var(--select-label-size);
        font-weight: var(--select-label-weight);
    }

    .select :global(.select-trigger) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--select-item-gap);
        width: 100%;
        min-height: var(--select-trigger-height);
        padding: 0 var(--select-trigger-padding);
        border: var(--border-width) solid var(--select-trigger-border);
        border-radius: var(--select-trigger-radius);
        background: var(--select-trigger-bg);
        line-height: var(--line-height-tight);
        text-align: start;
    }

    .select :global(.select-trigger:hover:not(:disabled)) {
        background: var(--select-trigger-bg-hover);
    }

    .select :global(.select-trigger[aria-invalid="true"]) {
        border-color: var(--select-trigger-border-error);
    }

    .select :global(.select-trigger:disabled) {
        opacity: var(--select-opacity-disabled);
    }

    .value {
        display: flex;
        align-items: center;
        gap: var(--select-item-gap);
        min-width: 0;
    }

    .value-text {
        /* keeps the box of a role mention from getting cut off */
        padding-block: var(--space-1);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .placeholder {
        color: var(--select-placeholder-text);
    }

    .chevron {
        display: inline-flex;
        flex-shrink: 0;
        color: var(--select-placeholder-text);
    }

    .chevron :global(svg) {
        width: var(--select-icon-size);
        height: var(--select-icon-size);
    }

    .error {
        color: var(--select-error-text);
        font-size: var(--select-error-size);
    }

    .select-icon {
        display: inline-flex;
        flex-shrink: 0;
    }

    .select-icon :global(svg) {
        width: var(--select-icon-size);
        height: var(--select-icon-size);
    }

    :global(.select-content) {
        z-index: var(--layer-popup);
        width: var(--bits-select-anchor-width);
        min-width: var(--bits-select-anchor-width);
        max-height: min(var(--select-content-max-height), var(--bits-select-content-available-height));
        overflow: hidden;
        border: var(--border-width) solid var(--select-content-border);
        border-radius: var(--select-content-radius);
        background: var(--select-content-bg);
        box-shadow: var(--select-content-shadow);
    }

    :global(.select-viewport) {
        padding: var(--select-content-padding);
    }

    :global(.select-item) {
        display: flex;
        align-items: center;
        gap: var(--select-item-gap);
        min-height: var(--select-item-min-height);
        padding: var(--select-item-padding);
        border-radius: var(--select-item-radius);
        color: var(--select-item-text);
        line-height: var(--line-height-tight);
        cursor: pointer;
        user-select: none;
        outline: none;
    }

    :global(.select-item[data-highlighted]) {
        background: var(--select-item-bg-hover);
    }

    .select-item-text {
        display: grid;
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .select-item-hint {
        color: var(--select-item-hint-text);
        font-size: var(--select-item-hint-size);
    }

    .select-item-check {
        display: inline-flex;
        flex-shrink: 0;
        width: var(--select-icon-size);
    }

    .select-item-check :global(svg) {
        width: var(--select-icon-size);
        height: var(--select-icon-size);
    }

    .select-empty {
        padding: var(--select-item-padding);
        color: var(--select-item-hint-text);
    }
</style>
