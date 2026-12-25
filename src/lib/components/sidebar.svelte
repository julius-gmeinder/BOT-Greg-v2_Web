<script lang="ts">
    import ArrowLeft from "@lucide/svelte/icons/arrow-left";
    import Bell from "@lucide/svelte/icons/bell";
    import Funnel from "@lucide/svelte/icons/funnel";
    import LayoutDashboard from "@lucide/svelte/icons/layout-dashboard";
    import LayoutGrid from "@lucide/svelte/icons/layout-grid";
    import Link from "@lucide/svelte/icons/link";
    import Menu from "@lucide/svelte/icons/menu";
    import Settings from "@lucide/svelte/icons/settings";
    import { MediaQuery } from "svelte/reactivity";
    import { afterNavigate } from "$app/navigation";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import Brand from "#lib/components/brand.svelte";
    import { currentTheme } from "#lib/components/current-theme.ts";
    import GuildSelect from "#lib/components/guild-select.svelte";
    import Profile from "#lib/components/profile.svelte";
    import ThemeToggle from "#lib/components/theme-toggle.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import type { Profile as ProfileData, Theme } from "#lib/models/index.ts";

    type Guild = { id: string; name: string; iconUrl: string | null };

    type Props = {
        guild: Guild;
        guilds: Guild[];
        profile: ProfileData | null;
        theme: Theme;
    };

    let { guild, guilds, profile, theme }: Props = $props();

    let open = $state(false);

    // same width as in the styles below and in the layout
    const wide = new MediaQuery("min-width: 52rem");

    afterNavigate(() => {
        open = false;
    });

    $effect(() => {
        if (wide.current) open = false;
    });

    const links = $derived(
        [
            {
                label: "Dashboard",
                href: resolve("/configuration/[guildId]", { guildId: guild.id }),
                icon: LayoutDashboard,
            },
            { label: "Alerts", href: resolve("/configuration/[guildId]/alerts", { guildId: guild.id }), icon: Bell },
            {
                label: "Filters",
                href: resolve("/configuration/[guildId]/filters", { guildId: guild.id }),
                icon: Funnel,
            },
            {
                label: "Role links",
                href: resolve("/configuration/[guildId]/role-links", { guildId: guild.id }),
                icon: Link,
            },
            {
                label: "Settings",
                href: resolve("/configuration/[guildId]/settings", { guildId: guild.id }),
                icon: Settings,
            },
        ].map((link) => ({ ...link, current: page.url.pathname === link.href })),
    );
</script>

{#snippet content()}
    <div class="guild">
        <GuildSelect {guild} {guilds} />
        <a class="item" href="{resolve('/configuration')}?all">
            <LayoutGrid aria-hidden="true" />
            All servers
        </a>
    </div>

    <nav aria-label="Server configuration">
        <ul class="nav">
            {#each links as { label, href, icon: Icon, current } (label)}
                <li>
                    <!-- resolved above -->
                    <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
                    <a class="item" {href} aria-current={current ? "page" : undefined}>
                        <Icon aria-hidden="true" />
                        {label}
                    </a>
                </li>
            {/each}
        </ul>
    </nav>

    <div class="footer">
        <a class="item" href={resolve("/(marketing)")}>
            <ArrowLeft aria-hidden="true" />
            Back to website
        </a>
        <ThemeToggle theme={currentTheme(theme)} />
        {#if profile}
            <Profile {profile} />
        {/if}
    </div>
{/snippet}

<aside class="sidebar">
    <Brand />
    <div class="panel">
        {@render content()}
    </div>
</aside>

<header class="topbar">
    <Brand />
    <Button variant="ghost" aria-haspopup="dialog" aria-expanded={open} onclick={() => (open = true)}>
        <Menu aria-hidden="true" />
        Menu
    </Button>
</header>

<Dialog bind:open title="Menu">
    <div class="panel drawer">
        {@render content()}
    </div>
</Dialog>

<style>
    .sidebar,
    .topbar {
        --sidebar-padding: var(--space-4);
    }

    .sidebar {
        position: sticky;
        top: 0;
        z-index: var(--layer-nav);
        display: none;
        flex-direction: column;
        gap: var(--space-4);
        height: 100vh;
        height: 100dvh;
        min-width: 0;
        overflow-y: auto;
        /* no space on the right, the current item reaches the island */
        padding: var(--sidebar-padding) 0 var(--sidebar-padding) var(--sidebar-padding);
    }

    .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        padding: var(--space-2) var(--sidebar-padding);
    }

    @media (min-width: 52rem) {
        .sidebar {
            display: flex;
        }

        .topbar {
            display: none;
        }
    }

    .panel {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: var(--space-5);
        min-width: 0;
    }

    .guild {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-2);
    }

    .nav {
        display: grid;
        gap: var(--space-1);
    }

    .item {
        --sidebar-item-text: var(--color-text-muted);
        --sidebar-item-text-active: var(--color-text);
        --sidebar-item-bg-hover: var(--color-surface-hover);
        --sidebar-item-bg-current: var(--color-accent-soft);
        --sidebar-item-radius: var(--radius-m);
        --sidebar-item-icon-current: var(--color-accent-border);
        --sidebar-item-icon-size: var(--size-icon-m);

        display: flex;
        align-items: center;
        gap: var(--space-3);
        min-height: var(--size-control-m);
        padding: 0 var(--space-3);
        border-radius: var(--sidebar-item-radius);
        color: var(--sidebar-item-text);
        font-weight: var(--font-weight-medium);
        text-decoration: none;
    }

    .item:hover {
        background: var(--sidebar-item-bg-hover);
        color: var(--sidebar-item-text-active);
    }

    .item[aria-current] {
        background: var(--sidebar-item-bg-current);
        color: var(--sidebar-item-text-active);
    }

    .sidebar .guild,
    .sidebar .footer,
    .sidebar .nav .item {
        margin-right: var(--sidebar-padding);
    }

    .sidebar .item:hover {
        --sidebar-item-bg-hover: var(--color-frame-hover);
    }

    /* the current item is a part of the island: same color, no gap, rounded inner corners */
    .sidebar .nav .item[aria-current] {
        --sidebar-item-bg-current: var(--color-bg);
        --sidebar-item-corner: var(--radius-xl);

        position: relative;
        margin-right: 0;
        border: var(--border-width) solid var(--color-frame-border);
        border-right: none;
        /* the border must not move the text */
        padding-left: calc(var(--space-3) - var(--border-width));
        border-radius: var(--sidebar-item-corner) 0 0 var(--sidebar-item-corner);
        background: var(--sidebar-item-bg-current);
        outline-offset: calc(var(--focus-width) * -1);
    }

    .sidebar .item[aria-current]::before,
    .sidebar .item[aria-current]::after {
        content: "";
        position: absolute;
        right: 0;
        width: var(--sidebar-item-corner);
        height: var(--sidebar-item-corner);
        pointer-events: none;
    }

    .sidebar .item[aria-current]::before {
        bottom: 100%;
        background: radial-gradient(
            circle at 0 0,
            transparent calc(var(--sidebar-item-corner) - var(--border-width)),
            var(--color-frame-border) calc(var(--sidebar-item-corner) - var(--border-width) + 0.5px),
            var(--color-frame-border) var(--sidebar-item-corner),
            var(--sidebar-item-bg-current) calc(var(--sidebar-item-corner) + 0.5px)
        );
    }

    .sidebar .item[aria-current]::after {
        top: 100%;
        background: radial-gradient(
            circle at 0 100%,
            transparent calc(var(--sidebar-item-corner) - var(--border-width)),
            var(--color-frame-border) calc(var(--sidebar-item-corner) - var(--border-width) + 0.5px),
            var(--color-frame-border) var(--sidebar-item-corner),
            var(--sidebar-item-bg-current) calc(var(--sidebar-item-corner) + 0.5px)
        );
    }

    .item[aria-current] :global(svg) {
        color: var(--sidebar-item-icon-current);
    }

    .item :global(svg) {
        flex-shrink: 0;
        width: var(--sidebar-item-icon-size);
        height: var(--sidebar-item-icon-size);
    }

    .footer {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        justify-items: start;
        gap: var(--space-3);
        margin-top: auto;
    }

    .footer > :global(*) {
        max-width: 100%;
    }

    .footer > .item,
    .footer > :global(.profile) {
        justify-self: stretch;
    }

    /* turns the dialog into a drawer on the left */
    :global(.dialog-content:has(.drawer)) {
        --drawer-width: 18rem;

        top: 0;
        left: 0;
        width: min(var(--drawer-width), 100% - var(--space-7));
        height: 100dvh;
        max-height: 100dvh;
        border-width: 0 var(--border-width) 0 0;
        border-radius: 0;
        translate: none;
    }

    :global(.dialog-content .dialog-body:has(> .drawer)) {
        display: flex;
        flex: 1;
        flex-direction: column;
    }
</style>
