<script lang="ts">
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import RotateCw from "~icons/ph/arrow-clockwise-bold";
    import ExternalLink from "~icons/ph/arrow-square-out-bold";
    import Button from "#lib/components/ui/button.svelte";

    type Props = {
        error: App.Error;
    };

    let { error }: Props = $props();

    const gregMissing = $derived(error.code === "gregMissing");

    const view = $derived.by(() => {
        if (gregMissing) {
            return {
                title: "Greg is not on this server",
                // the title is too long for a tab
                tab: "Not on this server",
                text: "Invite him first. Once he joined, reload this page."
            };
        }

        if (page.status === 403) {
            return { title: "No access", text: error.message };
        }

        if (page.status === 404) {
            return { title: "Page not found", text: "There is nothing here." };
        }

        if (page.status === 502) {
            return { title: "No connection", text: error.message };
        }

        return { title: "Something went wrong", text: error.message };
    });

    // preselects the server if the url names one
    const inviteUrl = $derived.by(() => {
        if (!page.data.inviteUrl) {
            return null;
        }

        const url = new URL(page.data.inviteUrl as string);

        if (page.params.guildId) {
            url.searchParams.set("guild_id", page.params.guildId);
            url.searchParams.set("disable_guild_select", "true");
        }

        return url.toString();
    });

    function reload() {
        location.reload();
    }
</script>

<svelte:head>
    <title>{view.tab ?? view.title} · BOT Greg</title>
</svelte:head>

<div class="error-view">
    <p class="status">Error {page.status}</p>
    <h1>{view.title}</h1>
    <p class="text">{view.text}</p>
    <div class="actions">
        {#if gregMissing}
            {#if inviteUrl}
                <Button variant="primary" icon={ExternalLink} href={inviteUrl} target="_blank" rel="noreferrer">
                    Invite Greg
                </Button>
            {/if}
            <Button icon={RotateCw} onclick={reload}>Reload</Button>
        {:else if page.status === 502}
            <Button variant="primary" icon={RotateCw} onclick={reload}>Try again</Button>
        {/if}
    </div>
    <p class="links">
        <a href="{resolve('/configuration')}?all">All servers</a>
        <a href={resolve("/(website)")}>Back to website</a>
    </p>
</div>

<style>
    .error-view {
        --error-view-gap: var(--space-4);
        --error-view-width: 32rem;
        --error-view-muted: var(--color-text-muted);

        display: grid;
        justify-items: center;
        gap: var(--error-view-gap);
        width: 100%;
        max-width: var(--error-view-width);
        margin: 0 auto;
        padding: var(--space-8) var(--space-4);
        text-align: center;
    }

    .status {
        color: var(--error-view-muted);
        font-size: var(--font-size-s);
    }

    .text {
        color: var(--error-view-muted);
    }

    .actions,
    .links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: var(--error-view-gap);
    }

    .actions:empty {
        display: none;
    }
</style>
