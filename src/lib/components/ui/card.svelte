<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        children: Snippet;
        title?: string;
        description?: string;
        actions?: Snippet;
        href?: string;
    };

    let { children, title, description, actions, href }: Props = $props();

    // a link must not contain buttons: with actions only the title is the link and gets stretched over the card
    const wholeLink = $derived(href !== undefined && !(actions && title));
</script>

{#snippet body()}
    {#if title || actions}
        <div class="header">
            <div class="heading">
                {#if title}
                    <h3 class="title">
                        {#if href !== undefined && !wholeLink}
                            <!-- href comes from the caller, who resolves internal links -->
                            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
                            <a class="stretched" {href}>{title}</a>
                        {:else}
                            {title}
                        {/if}
                    </h3>
                {/if}
                {#if description}
                    <p class="description">{description}</p>
                {/if}
            </div>
            {#if actions}
                <div class="actions">{@render actions()}</div>
            {/if}
        </div>
    {:else if description}
        <p class="description">{description}</p>
    {/if}
    <div class="content">{@render children()}</div>
{/snippet}

{#if wholeLink}
    <!-- href comes from the caller, who resolves internal links -->
    <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
    <a class="card link" {href}>{@render body()}</a>
{:else}
    <article class={["card", { link: href !== undefined }]}>{@render body()}</article>
{/if}

<style>
    .card {
        --card-bg: var(--color-surface);
        --card-bg-hover: var(--color-surface-raised);
        --card-border: var(--color-border);
        --card-border-hover: var(--color-border-hover);
        --card-shadow: var(--shadow-resting);
        --card-shadow-hover: var(--shadow-raised);
        --card-radius: var(--radius-l);
        --card-padding: var(--space-5);
        --card-gap: var(--space-4);
        --card-header-min-height: var(--space-5);
        --card-title-size: var(--font-size-l);
        --card-description-text: var(--color-text-muted);
        --card-description-size: var(--font-size-s);
        --card-duration: var(--duration-fast);

        position: relative;
        display: flex;
        flex-direction: column;
        gap: var(--card-gap);
        min-width: 0;
        padding: var(--card-padding);
        border: var(--border-width) solid var(--card-border);
        border-radius: var(--card-radius);
        background: var(--card-bg);
        box-shadow: var(--card-shadow);
        color: inherit;
        text-decoration: none;
    }

    .link {
        transition:
            background-color var(--card-duration),
            border-color var(--card-duration),
            box-shadow var(--card-duration);
    }

    .link:hover {
        border-color: var(--card-border-hover);
        background: var(--card-bg-hover);
        box-shadow: var(--card-shadow-hover);
    }

    .header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--card-gap);
        /* as high as a badge, so cards with and without one line up */
        min-height: var(--card-header-min-height);
    }

    .heading {
        display: grid;
        flex: 1;
        gap: var(--space-1);
        min-width: 0;
    }

    .title {
        font-size: var(--card-title-size);
        overflow-wrap: anywhere;
    }

    .description {
        color: var(--card-description-text);
        font-size: var(--card-description-size);
    }

    .stretched {
        color: inherit;
        text-decoration: none;
    }

    .stretched::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: var(--card-radius);
    }

    .stretched:focus-visible {
        outline: none;
    }

    .stretched:focus-visible::after {
        outline: var(--focus-width) solid var(--color-focus);
        outline-offset: var(--focus-offset);
    }

    /* above the stretched link */
    .actions {
        position: relative;
        z-index: 1;
        display: flex;
        gap: var(--space-2);
    }

    .content {
        flex: 1;
    }

    .content:empty {
        display: none;
    }
</style>
