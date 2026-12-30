<script lang="ts">
    import { Combobox } from "bits-ui";
    import Check from "~icons/ph/check-bold";
    import X from "~icons/ph/x-bold";
    import { onDestroy } from "svelte";
    import type { Suggestion } from "#lib/models/index.ts";
    import Spinner from "./spinner.svelte";

    type Props = {
        value: string;
        load: (query: string) => Promise<Suggestion[]>;
        label: string;
        placeholder?: string;
        name?: string;
        disabled?: boolean;
    };

    let { value = $bindable(), load, label, placeholder = "Type to search", name, disabled = false }: Props = $props();

    const id = $props.id();
    const debounceMs = 200;

    let open = $state(false);
    // the picked suggestion, kept to show its name after the list changed
    let picked = $state<Suggestion | null>(null);
    // null = the input shows the selection, a string = what the user is typing
    let query = $state<string | null>(null);
    let suggestions = $state<Suggestion[]>([]);
    let status = $state<"loading" | "done" | "failed">("loading");

    let timer: ReturnType<typeof setTimeout> | undefined;
    // answers of older requests are ignored
    let latest = 0;

    const selectedName = $derived(!value ? "" : picked?.value === value ? picked.name : value);
    const text = $derived(query ?? selectedName);
    const items = $derived(suggestions.map((item) => ({ value: item.value, label: item.name })));

    function search(input: string, delay: number) {
        clearTimeout(timer);
        const request = ++latest;
        status = "loading";

        timer = setTimeout(() => {
            void load(input).then(
                (result) => {
                    if (request !== latest) return;
                    suggestions = result;
                    status = "done";
                },
                () => {
                    if (request !== latest) return;
                    suggestions = [];
                    status = "failed";
                },
            );
        }, delay);
    }

    function stop() {
        clearTimeout(timer);
        latest++;
    }

    function openList() {
        if (disabled || open) return;
        open = true;
        search(query ?? "", 0);
    }

    function reset() {
        open = false;
        query = null;
        suggestions = [];
        stop();
    }

    function onOpenChange(next: boolean) {
        if (!next) return reset();
        search(query ?? "", 0);
    }

    function onInput(event: Event & { currentTarget: HTMLInputElement }) {
        query = event.currentTarget.value;
        open = true;
        search(query, debounceMs);
    }

    function onSelect(next: string) {
        const item = suggestions.find((suggestion) => suggestion.value === next);
        if (!item) return;
        picked = item;
        value = item.value;
        query = null;
    }

    function clear() {
        picked = null;
        value = "";
        reset();
        document.getElementById(id)?.focus();
    }

    onDestroy(stop);
</script>

<div class="combobox">
    <label class="label" for={id}>{label}</label>
    <Combobox.Root
        type="single"
        bind:open
        bind:value={() => value, onSelect}
        inputValue={text}
        {items}
        {disabled}
        {onOpenChange}
        allowDeselect={false}
    >
        <div class="field">
            <Combobox.Input {id} oninput={onInput}>
                {#snippet child({ props })}
                    <!-- own value: the one of bits ui does not always follow a reset -->
                    <input
                        {...props}
                        class="combobox-input"
                        value={text}
                        {placeholder}
                        autocomplete="off"
                        spellcheck="false"
                        onclick={openList}
                        onblur={() => {
                            if (!open) query = null;
                        }}
                    />
                {/snippet}
            </Combobox.Input>
            {#if value && !disabled}
                <button type="button" class="clear" aria-label="Clear {label}" onclick={clear}>
                    <X />
                </button>
            {/if}
        </div>
        <Combobox.Portal>
            <Combobox.Content class="combobox-content" sideOffset={4} collisionPadding={8}>
                <Combobox.Viewport class="combobox-viewport">
                    {#if status === "done"}
                        {#each suggestions as item (item.value)}
                            <Combobox.Item class="combobox-item" value={item.value} label={item.name}>
                                {#snippet children({ selected })}
                                    <span class="combobox-item-text">{item.name}</span>
                                    {#if selected}<Check aria-hidden="true" />{/if}
                                {/snippet}
                            </Combobox.Item>
                        {/each}
                    {/if}
                    <p class="combobox-status" role="status">
                        {#if status === "loading"}
                            <Spinner /> Searching...
                        {:else if status === "failed"}
                            Could not load suggestions, please try again.
                        {:else if suggestions.length === 0}
                            Nothing found
                        {/if}
                    </p>
                </Combobox.Viewport>
            </Combobox.Content>
        </Combobox.Portal>
    </Combobox.Root>
    {#if name}
        <input type="hidden" {name} {value} {disabled} />
    {/if}
</div>

<style>
    /* the list is rendered in a portal, so its vars live on :root */
    :global(:root) {
        --combobox-content-bg: var(--color-surface);
        --combobox-content-border: var(--color-border-hover);
        --combobox-content-radius: var(--radius-l);
        --combobox-content-shadow: var(--shadow-popup);
        --combobox-content-max-height: var(--size-popup-max);
        --combobox-item-bg-current: var(--color-surface-subtle);
        /* one step more than the current one, so it is visible there too */
        --combobox-item-bg-hover: var(--color-surface-active);
        --combobox-item-check: var(--color-selected);
        --combobox-item-min-height: var(--size-control-m);
        --combobox-item-padding: var(--space-2) var(--space-4);
        --combobox-item-gap: var(--space-2);
        --combobox-status-text: var(--color-text-muted);
        --combobox-status-size: var(--font-size-s);
        --combobox-icon-size: var(--size-icon-m);
    }

    .combobox {
        --combobox-gap: var(--space-2);
        --combobox-label-weight: var(--font-weight-medium);
        --combobox-label-size: var(--font-size-s);
        /* same as the select */
        --combobox-input-bg: var(--color-surface-subtle);
        --combobox-input-border: var(--color-border);
        --combobox-input-radius: var(--radius-m);
        --combobox-input-height: var(--size-control-m);
        --combobox-input-padding: var(--space-3);
        --combobox-input-size: var(--font-size-input);
        --combobox-placeholder-text: var(--color-text-muted);
        --combobox-clear-size: var(--size-control-m);
        --combobox-clear-text: var(--color-text-muted);
        --combobox-clear-text-hover: var(--color-text);
        --combobox-opacity-disabled: var(--opacity-disabled);

        display: grid;
        gap: var(--combobox-gap);
        min-width: 0;
    }

    .label {
        font-size: var(--combobox-label-size);
        font-weight: var(--combobox-label-weight);
    }

    .field {
        display: flex;
        border: var(--border-width) solid var(--combobox-input-border);
        border-radius: var(--combobox-input-radius);
        background: var(--combobox-input-bg);
    }

    .field:focus-within {
        outline: var(--focus-width) solid var(--color-focus);
        outline-offset: var(--focus-offset);
    }

    .field :global(.combobox-input) {
        flex: 1;
        min-width: 0;
        height: var(--combobox-input-height);
        padding: 0 var(--combobox-input-padding);
        border: none;
        background: transparent;
        font-size: var(--combobox-input-size);
        text-overflow: ellipsis;
        outline: none;
    }

    .field :global(.combobox-input::placeholder) {
        color: var(--combobox-placeholder-text);
    }

    .field:has(:global(.combobox-input:disabled)) {
        opacity: var(--combobox-opacity-disabled);
    }

    .clear {
        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--combobox-clear-size);
        border-radius: var(--combobox-input-radius);
        color: var(--combobox-clear-text);
    }

    .clear:hover {
        color: var(--combobox-clear-text-hover);
    }

    .clear :global(svg) {
        width: var(--combobox-icon-size);
        height: var(--combobox-icon-size);
    }

    :global(.combobox-content) {
        z-index: var(--layer-popup);
        width: var(--bits-combobox-anchor-width);
        min-width: var(--bits-combobox-anchor-width);
        max-height: min(var(--combobox-content-max-height), var(--bits-combobox-content-available-height));
        overflow: hidden;
        border: var(--border-width) solid var(--combobox-content-border);
        border-radius: var(--combobox-content-radius);
        background: var(--combobox-content-bg);
        box-shadow: var(--combobox-content-shadow);
    }

    :global(.combobox-item) {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--combobox-item-gap);
        min-height: var(--combobox-item-min-height);
        padding: var(--combobox-item-padding);
        line-height: var(--line-height-tight);
        cursor: pointer;
        user-select: none;
    }

    :global(.combobox-item[data-selected]) {
        background: var(--combobox-item-bg-current);
    }

    :global(.combobox-item[data-highlighted]) {
        background: var(--combobox-item-bg-hover);
    }

    :global(.combobox-item svg) {
        flex-shrink: 0;
        color: var(--combobox-item-check);
        width: var(--combobox-icon-size);
        height: var(--combobox-icon-size);
    }

    .combobox-item-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .combobox-status {
        display: flex;
        align-items: center;
        gap: var(--combobox-item-gap);
        padding: var(--combobox-item-padding);
        color: var(--combobox-status-text);
        font-size: var(--combobox-status-size);
    }

    .combobox-status:empty {
        padding: 0;
    }
</style>
