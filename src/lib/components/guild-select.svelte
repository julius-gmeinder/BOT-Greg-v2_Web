<script lang="ts">
    import { createRawSnippet, type Snippet } from "svelte";
    import { goto } from "$app/navigation";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import Select from "#lib/components/ui/select.svelte";

    type Guild = { id: string; name: string; iconUrl: string | null };

    type Props = {
        guild: Pick<Guild, "id">;
        guilds: Guild[];
    };

    let { guild, guilds }: Props = $props();

    // select takes a snippet without arguments, so every server needs its own.
    // Name and url are set as properties, never as part of the html
    function buildIcon({ name, iconUrl }: Guild): Snippet {
        return createRawSnippet(() => ({
            render: () =>
                iconUrl ? '<img class="guild-select-icon" alt="">' : '<span class="guild-select-icon"></span>',
            setup: (node) => {
                if (node instanceof HTMLImageElement && iconUrl) node.src = iconUrl;
                else node.textContent = Array.from(name.trim())[0] ?? "?";
            },
        }));
    }

    const options = $derived(guilds.map((entry) => ({ value: entry.id, label: entry.name, icon: buildIcon(entry) })));

    // same subpage on the other server
    function switchTo(guildId: string) {
        if (guildId === guild.id) return;

        const current = resolve("/configuration/[guildId]", { guildId: guild.id });
        const subpage = page.url.pathname.slice(current.length);

        // eslint does not see that the path starts with a resolved one
        // eslint-disable-next-line svelte/no-navigation-without-resolve
        void goto(resolve("/configuration/[guildId]", { guildId }) + subpage);
    }
</script>

<Select label="Server" {options} bind:value={() => guild.id, switchTo} />

<style>
    /* the list is rendered in a portal, so this has to be global */
    :global(.guild-select-icon) {
        --guild-select-icon-size: var(--size-icon-l);
        --guild-select-icon-bg: var(--color-surface-active);

        display: inline-flex;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        width: var(--guild-select-icon-size);
        height: var(--guild-select-icon-size);
        border-radius: var(--radius-round);
        background: var(--guild-select-icon-bg);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
    }
</style>
