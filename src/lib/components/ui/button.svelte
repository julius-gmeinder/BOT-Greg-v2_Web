<script lang="ts">
    import type { Component, Snippet } from "svelte";
    import type { HTMLAnchorAttributes, HTMLButtonAttributes, SvelteHTMLElements } from "svelte/elements";
    import Spinner from "#lib/components/ui/spinner.svelte";

    type Icon = Component<SvelteHTMLElements["svg"]>;

    type Props = Omit<HTMLButtonAttributes & HTMLAnchorAttributes, "href" | "type" | "disabled" | "children"> & {
        size?: "s" | "m";
        href?: string;
        type?: HTMLButtonAttributes["type"];
        disabled?: boolean;
        loading?: boolean;
        children: Snippet;
    } & (
            | { variant: "primary"; icon: Icon } // every primary button has an icon
            | { variant?: "secondary" | "tertiary" | "ghost" | "danger"; icon?: Icon }
        );

    let {
        variant = "tertiary",
        icon: Icon,
        size = "m",
        href,
        type = "button",
        disabled = false,
        loading = false,
        children,
        class: className,
        ...rest
    }: Props = $props();

    const inactive = $derived(disabled || loading);
</script>

{#snippet content()}
    {#if loading}
        <Spinner />
    {/if}
    <span class="content">
        {#if Icon && !loading}
            <Icon aria-hidden="true" />
        {/if}
        {@render children()}
    </span>
{/snippet}

{#if href !== undefined}
    <!-- href comes from the caller, who resolves internal links -->
    <!-- eslint-disable svelte/no-navigation-without-resolve -->
    <a
        {...rest}
        class={["button", variant, size, className]}
        href={inactive ? undefined : href}
        role={inactive ? "link" : undefined}
        aria-disabled={inactive || undefined}
        aria-busy={loading || undefined}
    >
        {@render content()}
    </a>
    <!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
    <button
        {...rest}
        class={["button", variant, size, className]}
        {type}
        disabled={inactive}
        aria-busy={loading || undefined}
    >
        {@render content()}
    </button>
{/if}

<style>
    .button {
        /* no borders in the light theme: grey, because buttons also sit on white cards */
        --button-bg: light-dark(var(--color-surface-active), var(--color-surface));
        --button-bg-hover: light-dark(var(--paper-200), var(--color-surface-subtle));
        --button-bg-active: light-dark(var(--paper-250), var(--color-surface-active));
        --button-text: var(--color-text);
        /* stronger than the border of a card, buttons also sit on cards */
        --button-border: light-dark(transparent, var(--stone-700));
        --button-border-hover: light-dark(transparent, var(--color-border-hover));
        --button-shadow: var(--shadow-resting);
        --button-height: var(--size-control-m);
        --button-padding: var(--space-4);
        --button-font-family: var(--font-sans);
        --button-font-style: normal;
        --button-text-transform: none;
        --button-font-size: var(--font-size-m);
        --button-font-weight: var(--font-weight-regular);
        --button-radius: var(--radius-m);
        --button-border-width: var(--border-width);
        --button-gap: var(--space-2);
        --button-icon-size: var(--size-icon-m);
        --button-opacity-disabled: var(--opacity-disabled);
        --button-duration: var(--duration-fast);
        --spinner-size: var(--button-icon-size);

        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        gap: var(--button-gap);
        min-height: var(--button-height);
        padding: 0 var(--button-padding);
        border: var(--button-border-width) solid var(--button-border);
        border-radius: var(--button-radius);
        background: var(--button-bg);
        box-shadow: var(--button-shadow);
        color: var(--button-text);
        font-family: var(--button-font-family);
        font-style: var(--button-font-style);
        text-transform: var(--button-text-transform);
        font-size: var(--button-font-size);
        font-weight: var(--button-font-weight);
        line-height: var(--line-height-tight);
        text-align: center;
        text-decoration: none;
        user-select: none;
        transition:
            background-color var(--button-duration),
            border-color var(--button-duration);
    }

    .button:hover:not(:disabled, [aria-disabled="true"]) {
        border-color: var(--button-border-hover);
        background: var(--button-bg-hover);
    }

    .button:active:not(:disabled, [aria-disabled="true"]) {
        background: var(--button-bg-active);
    }

    .button:disabled,
    .button[aria-disabled="true"] {
        opacity: var(--button-opacity-disabled);
        cursor: not-allowed;
    }

    .button[aria-busy="true"] {
        cursor: progress;
    }

    .primary {
        --button-bg: var(--color-accent);
        --button-bg-hover: var(--color-accent-hover);
        --button-bg-active: var(--color-accent-hover);
        --button-text: var(--color-accent-text);
        --button-border: light-dark(transparent, var(--color-accent-border));
        --button-border-hover: light-dark(transparent, var(--color-accent-border));
        --button-font-family: var(--font-display);
        --button-font-style: var(--font-style-display);
        --button-text-transform: var(--text-transform-display);
        --button-font-weight: var(--font-weight-semibold);
    }

    .secondary {
        --button-bg: var(--color-accent-alt);
        --button-bg-hover: var(--color-accent-alt-hover);
        --button-bg-active: var(--color-accent-alt-hover);
        --button-text: var(--color-accent-alt-text);
        --button-border: var(--color-accent-alt-border);
        --button-border-hover: var(--color-accent-alt-border);
    }

    /* tertiary is the default above */

    .ghost {
        --button-bg: transparent;
        --button-border: transparent;
        --button-border-hover: transparent;
        --button-shadow: none;
    }

    .danger {
        --button-bg: var(--color-danger);
        --button-bg-hover: var(--color-danger-hover);
        --button-bg-active: var(--color-danger-hover);
        --button-text: var(--color-on-danger);
        --button-border: var(--color-danger);
        --button-border-hover: var(--color-danger-hover);
    }

    .s {
        --button-height: var(--size-control-s);
        --button-padding: var(--space-3);
        --button-font-size: var(--font-size-s);
        --button-icon-size: var(--size-icon-s);
    }

    .content {
        display: inline-flex;
        align-items: center;
        gap: var(--button-gap);
    }

    .content :global(svg) {
        width: var(--button-icon-size);
        height: var(--button-icon-size);
    }
</style>
