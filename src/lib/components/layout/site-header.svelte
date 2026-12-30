<script lang="ts">
    import LogIn from "~icons/ph/sign-in-bold";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import Brand from "#lib/components/layout/brand.svelte";
    import { currentTheme } from "#lib/components/layout/current-theme.ts";
    import Profile from "#lib/components/layout/profile.svelte";
    import SkipLink from "#lib/components/layout/skip-link.svelte";
    import ThemeToggle from "#lib/components/layout/theme-toggle.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { Profile as ProfileData, Theme } from "#lib/models/index.ts";

    type Props = {
        profile: ProfileData | null;
        theme: Theme;
    };

    let { profile, theme }: Props = $props();

    const path = $derived(page.url.pathname);
    // the way to the configuration goes through it
    const onLogin = $derived(path === resolve("/login"));

    // the login page knows where the user wanted to go
    const loginUrl = $derived(`/login/discord${onLogin ? page.url.search : ""}`);

    const home = resolve("/(marketing)");
    const configuration = resolve("/configuration");
    const terms = resolve("/(marketing)/(legal)/terms");
    const privacy = resolve("/(marketing)/(legal)/privacy");

    // the bot, then the legal pages, with space in between
    const groups = $derived([
        [
            { label: "Home", href: home, current: path === home },
            { label: "Config", href: configuration, current: path.startsWith(configuration) || onLogin },
        ],
        [
            { label: "Terms", href: terms, current: path === terms },
            { label: "Privacy", href: privacy, current: path === privacy },
        ],
    ]);
</script>

<SkipLink />
<header class="site-header">
    <div class="inner">
        <Brand />
        <nav class="nav" aria-label="Main">
            {#each groups as links, index (index)}
                <ul class="links">
                    {#each links as { label, href, current } (label)}
                        <li>
                            <!-- resolved above -->
                            <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
                            <a class="link" {href} aria-current={current ? "page" : undefined}>{label}</a>
                        </li>
                    {/each}
                </ul>
            {/each}
        </nav>
        <div class="account">
            <ThemeToggle theme={currentTheme(theme)} />
            {#if profile}
                <Profile {profile} />
            {:else}
                <!-- an endpoint, not a page. Skips the login page, the button already says what happens -->
                <Button variant="primary" icon={LogIn} href={loginUrl} data-sveltekit-reload size="s">Log in</Button>
            {/if}
        </div>
    </div>
</header>

<style>
    .site-header {
        --site-header-gap: var(--space-5);
        --site-header-padding: var(--space-4);
        --site-header-account-gap: var(--space-2);
        --site-header-link-padding: var(--space-4);
        --site-header-group-gap: var(--space-4);
        --site-header-link-text: var(--color-text-muted);
        --site-header-link-text-hover: var(--color-text);
        --site-header-link-bg-current: var(--color-bg);
        --site-header-link-corner: var(--radius-xl);
        --site-header-link-letter-spacing: var(--letter-spacing-wide);

        /* no space at the bottom, the current link reaches the island */
        padding: 0 var(--site-header-padding);
    }

    .inner {
        display: grid;
        /* equal sides, so the links are in the center of the page */
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        column-gap: var(--site-header-gap);
        min-height: var(--size-site-header);
    }

    .nav {
        display: flex;
        align-self: flex-end;
        gap: var(--site-header-group-gap);
    }

    .links {
        display: flex;
    }

    .link {
        position: relative;
        display: inline-flex;
        align-items: center;
        /* same space above and below, so the text lines up with the logo */
        min-height: calc(var(--size-site-header) - var(--space-2));
        padding: 0 var(--site-header-link-padding) var(--space-2);
        border: var(--border-width) solid transparent;
        border-bottom: none;
        border-radius: var(--site-header-link-corner) var(--site-header-link-corner) 0 0;
        color: var(--site-header-link-text);
        font-weight: var(--font-weight-medium);
        letter-spacing: var(--site-header-link-letter-spacing);
        text-decoration: none;
        outline-offset: calc(var(--focus-width) * -1);
        transition: color var(--duration-fast);
    }

    .link:hover,
    .link[aria-current] {
        color: var(--site-header-link-text-hover);
    }

    /* the current link is a part of the island: same color, no gap, rounded inner corners */
    .link[aria-current] {
        border-color: var(--color-frame-border);
        background: var(--site-header-link-bg-current);
    }

    .link[aria-current]::before,
    .link[aria-current]::after {
        content: "";
        position: absolute;
        bottom: 0;
        width: var(--site-header-link-corner);
        height: var(--site-header-link-corner);
        pointer-events: none;
    }

    .link[aria-current]::before {
        right: 100%;
        background: radial-gradient(
            circle at 0 0,
            transparent calc(var(--site-header-link-corner) - var(--border-width)),
            var(--color-frame-border) calc(var(--site-header-link-corner) - var(--border-width) + 0.5px),
            var(--color-frame-border) var(--site-header-link-corner),
            var(--site-header-link-bg-current) calc(var(--site-header-link-corner) + 0.5px)
        );
    }

    .link[aria-current]::after {
        left: 100%;
        background: radial-gradient(
            circle at 100% 0,
            transparent calc(var(--site-header-link-corner) - var(--border-width)),
            var(--color-frame-border) calc(var(--site-header-link-corner) - var(--border-width) + 0.5px),
            var(--color-frame-border) var(--site-header-link-corner),
            var(--site-header-link-bg-current) calc(var(--site-header-link-corner) + 0.5px)
        );
    }

    .account {
        display: flex;
        align-items: center;
        gap: var(--site-header-account-gap);
        justify-self: end;
    }

    /* the log in button is as high as the theme toggle, and a little wider than other small ones */
    .account > :global(.button) {
        --button-padding: calc(var(--space-3) + 1px);
        --button-gap: calc(var(--space-2) + 1px);

        align-self: stretch;
    }

    /* two rows: the links get the second one */
    @media (width < 52rem) {
        .site-header {
            --site-header-link-padding: var(--space-2);
            --site-header-link-letter-spacing: normal;
            --site-header-link-corner: var(--radius-l);
        }

        .inner {
            grid-template-columns: 1fr auto;
            column-gap: var(--space-2);
            padding-top: var(--space-2);
        }

        .nav {
            order: 1;
            grid-column: 1 / -1;
            justify-self: center;
            margin-top: var(--space-2);
        }

        .link {
            min-height: var(--size-control-m);
            padding-bottom: 0;
        }
    }

    /* very small phones: the log in button needs the space */
    @media (width < 23rem) {
        .site-header {
            --site-header-padding: var(--space-2);
            --site-header-account-gap: var(--space-1);
            --site-header-link-padding: var(--space-1);
            --site-header-group-gap: var(--space-2);
            --site-header-link-corner: var(--radius-m);
        }
    }

    @media (min-width: 52rem) {
        .site-header {
            position: sticky;
            top: 0;
            z-index: var(--layer-nav);
        }
    }

    /* below that everything only fits into one row with the small gaps */
    @media (min-width: 64rem) {
        .site-header {
            --site-header-padding: var(--space-5);
            --site-header-account-gap: var(--space-4);
            --site-header-group-gap: var(--space-7);
        }
    }

    /* the island paints the frame with a shadow, which is off in this mode */
    @media (forced-colors: active) {
        .site-header {
            background: Canvas;
        }
    }
</style>
