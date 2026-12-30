<script lang="ts">
    import { Command, Popover, Select } from "bits-ui";
    import Check from "~icons/ph/check-bold";
    import ChevronDown from "~icons/ph/caret-down-bold";
    import Search from "~icons/ph/magnifying-glass-bold";
    import type { Snippet } from "svelte";
    import { matchesName } from "#lib/utils/search.ts";

    type Option = { value: string; label: string; hint?: string; icon?: Snippet };

    type Props = {
        value: string;
        options: Option[];
        label: string;
        placeholder?: string;
        disabled?: boolean;
        name?: string;
        error?: string;
        // search field above the list, for lists that can get long
        searchable?: boolean;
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
        searchable = false,
        text,
    }: Props = $props();

    const id = $props.id();

    const selected = $derived(options.find((option) => option.value === value));
    const items = $derived(options.map((option) => ({ value: option.value, label: option.label })));

    let open = $state(false);
    let query = $state("");
    // the option the arrow keys are on
    let highlighted = $state("");
    const found = $derived(options.filter((option) => matchesName(option.label, query)));

    function onOpenChange(next: boolean) {
        if (!next) return;
        query = "";
        highlighted = value;
    }

    // command would scroll before the popup is in place, which moves the whole page
    function showSelected(isOpen: boolean) {
        const list = document.getElementById(`${id}-list`);
        const item = list?.querySelector("[data-selected]");
        if (!isOpen || !list || !item) return;

        const { top, height } = item.getBoundingClientRect();
        list.scrollTop += top + height / 2 - (list.getBoundingClientRect().top + list.clientHeight / 2);
    }

    function pick(next: string) {
        value = next;
        open = false;
    }
</script>

{#snippet marker(option: Option)}
    {#if option.icon}
        <span class="select-icon" aria-hidden="true">{@render option.icon()}</span>
    {/if}
{/snippet}

{#snippet labelOf(option: Option)}
    {#if text}{@render text(option)}{:else}{option.label}{/if}
{/snippet}

{#snippet triggerContent()}
    <span class={["value", { placeholder: !selected }]} id="{id}-value">
        {#if selected}
            {@render marker(selected)}
        {/if}
        <span class="value-text">
            {#if selected}{@render labelOf(selected)}{:else}{placeholder}{/if}
        </span>
    </span>
    <span class="chevron" aria-hidden="true"><ChevronDown /></span>
{/snippet}

{#snippet itemContent(option: Option, isSelected: boolean)}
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

<div class="select">
    <span class="label" id="{id}-label">{label}</span>
    {#if searchable}
        <!-- bits ui has no select with a search field, so this one is a popover with a command list -->
        <Popover.Root bind:open {onOpenChange} onOpenChangeComplete={showSelected}>
            <Popover.Trigger
                class="select-trigger"
                {disabled}
                aria-labelledby="{id}-label {id}-value"
                aria-describedby={error ? `${id}-error` : undefined}
                aria-invalid={error ? true : undefined}
            >
                {@render triggerContent()}
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Content
                    class="select-content select-content-searchable"
                    align="start"
                    sideOffset={4}
                    collisionPadding={8}
                    aria-labelledby="{id}-label"
                >
                    <Command.Root
                        class="select-command"
                        bind:value={highlighted}
                        shouldFilter={false}
                        vimBindings={false}
                        disableInitialScroll
                        {label}
                    >
                        <div class="select-search">
                            <Search aria-hidden="true" />
                            <Command.Input
                                class="select-search-input"
                                bind:value={query}
                                placeholder="Search"
                                autocomplete="off"
                                spellcheck="false"
                            />
                        </div>
                        <Command.List id="{id}-list" class="select-list" aria-label={label}>
                            {#each found as option (option.value)}
                                <Command.Item
                                    class={["select-item", { "select-item-current": option.value === value }]}
                                    value={option.value}
                                    onSelect={() => pick(option.value)}
                                >
                                    {@render itemContent(option, option.value === value)}
                                </Command.Item>
                            {/each}
                        </Command.List>
                        {#if found.length === 0}
                            <p class="select-empty" role="status">
                                {options.length ? "Nothing found" : "Nothing to choose from"}
                            </p>
                        {/if}
                    </Command.Root>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    {:else}
        <Select.Root type="single" bind:value {items} {disabled}>
            <Select.Trigger
                class="select-trigger"
                aria-labelledby="{id}-label {id}-value"
                aria-describedby={error ? `${id}-error` : undefined}
                aria-invalid={error ? true : undefined}
            >
                {@render triggerContent()}
            </Select.Trigger>
            <Select.Portal>
                <Select.Content class="select-content" sideOffset={4} collisionPadding={8}>
                    <Select.Viewport class="select-viewport">
                        {#each options as option (option.value)}
                            <Select.Item
                                class={["select-item", { "select-item-current": option.value === value }]}
                                value={option.value}
                                label={option.label}
                            >
                                {#snippet children({ selected: isSelected })}
                                    {@render itemContent(option, isSelected)}
                                {/snippet}
                            </Select.Item>
                        {:else}
                            <p class="select-empty">Nothing to choose from</p>
                        {/each}
                    </Select.Viewport>
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    {/if}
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
        --select-content-border: var(--color-border-popup);
        --select-content-radius: var(--radius-l);
        --select-content-shadow: var(--shadow-popup);
        --select-content-max-height: var(--size-popup-max);
        --select-item-bg-current: var(--color-surface-subtle);
        /* one step more than the current one, so it is visible there too */
        --select-item-bg-hover: var(--color-surface-active);
        --select-item-check: var(--color-selected);
        --select-item-text: var(--color-text);
        --select-item-hint-text: var(--color-text-muted);
        --select-item-hint-size: var(--font-size-s);
        --select-item-min-height: var(--size-control-m);
        --select-item-padding: var(--space-2) var(--space-4);
        --select-item-gap: var(--space-2);
        --select-icon-size: var(--size-icon-m);
        --select-search-border: var(--color-border);
        --select-search-size: var(--font-size-input);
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
        transition: background-color var(--duration-fast);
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

    /* the search field stays, only the list below scrolls */
    :global(.select-content-searchable) {
        display: flex;
        width: var(--bits-popover-anchor-width);
        min-width: var(--bits-popover-anchor-width);
        max-height: min(var(--select-content-max-height), var(--bits-popover-content-available-height));
        outline: none;
    }

    :global(.select-command) {
        display: flex;
        flex: 1;
        flex-direction: column;
        min-width: 0;
    }

    .select-search {
        display: flex;
        flex-shrink: 0;
        align-items: center;
        gap: var(--select-item-gap);
        padding: 0 var(--space-4);
        border-bottom: var(--border-width) solid var(--select-search-border);
        color: var(--select-item-hint-text);
    }

    .select-search :global(svg) {
        flex-shrink: 0;
        width: var(--select-icon-size);
        height: var(--select-icon-size);
    }

    .select-search :global(.select-search-input) {
        flex: 1;
        min-width: 0;
        height: var(--select-item-min-height);
        border: none;
        background: transparent;
        color: var(--select-item-text);
        font-size: var(--select-search-size);
        /* the field has the focus as long as the list is open */
        outline: none;
    }

    .select-search :global(.select-search-input::placeholder) {
        color: var(--select-item-hint-text);
    }

    :global(.select-list) {
        overflow-y: auto;
    }

    :global(.select-item) {
        display: flex;
        align-items: center;
        gap: var(--select-item-gap);
        min-height: var(--select-item-min-height);
        padding: var(--select-item-padding);
        color: var(--select-item-text);
        line-height: var(--line-height-tight);
        cursor: pointer;
        user-select: none;
        outline: none;
    }

    :global(.select-item-current) {
        background: var(--select-item-bg-current);
    }

    :global(.select-item[data-highlighted]),
    :global(.select-list .select-item[data-selected]) {
        background: var(--select-item-bg-hover);
    }

    .select-item-text {
        display: flex;
        flex: 1;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--space-1) var(--space-2);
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
        color: var(--select-item-check);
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
