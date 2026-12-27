<script lang="ts">
    import LogIn from "@lucide/svelte/icons/log-in";
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import Brand from "#lib/components/brand.svelte";
    import { currentTheme } from "#lib/components/current-theme.ts";
    import Profile from "#lib/components/profile.svelte";
    import SkipLink from "#lib/components/skip-link.svelte";
    import ThemeToggle from "#lib/components/theme-toggle.svelte";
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
</script>

<SkipLink />
<header class="site-header">
    <div class="inner">
        <Brand />
        <nav aria-label="Main">
            <ul class="links">
                <li>
                    <a
                        class="link"
                        href="{resolve('/(marketing)')}#features"
                        aria-current={path === resolve("/(marketing)") ? "page" : undefined}
                    >
                        Features
                    </a>
                </li>
                <li>
                    <a
                        class="link"
                        href={resolve("/(marketing)/legal")}
                        aria-current={path.startsWith("/legal") ? "page" : undefined}
                    >
                        Legal
                    </a>
                </li>
                <li>
                    <a
                        class="link"
                        href={resolve("/configuration")}
                        aria-current={path.startsWith("/configuration") || onLogin ? "page" : undefined}
                    >
                        Configuration
                    </a>
                </li>
            </ul>
        </nav>
        <div class="account">
            <ThemeToggle theme={currentTheme(theme)} />
            {#if profile}
                <Profile {profile} />
            {:else if !onLogin}
                <!-- an endpoint, not a page. Skips the login page, the button already says what happens -->
                <Button variant="primary" icon={LogIn} href="/login/discord" data-sveltekit-reload size="s">
                    Log in
                </Button>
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
        --site-header-link-text: var(--color-text-muted);
        --site-header-link-text-hover: var(--color-text);
        --site-header-link-bg-current: var(--color-bg);
        --site-header-link-corner: var(--radius-xl);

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

    nav {
        align-self: flex-end;
    }

    .links {
        display: flex;
        flex-wrap: wrap;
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
        text-decoration: none;
        outline-offset: calc(var(--focus-width) * -1);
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
        .inner {
            grid-template-columns: 1fr auto;
            column-gap: var(--space-2);
            padding-top: var(--space-2);
        }

        nav {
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
        }
    }

    @media (min-width: 52rem) {
        .site-header {
            --site-header-padding: var(--space-5);
            --site-header-account-gap: var(--space-4);
            --site-header-link-padding: var(--space-5);

            position: sticky;
            top: 0;
            z-index: var(--layer-nav);
        }
    }

    /* the island paints the frame with a shadow, which is off in this mode */
    @media (forced-colors: active) {
        .site-header {
            background: Canvas;
        }
    }
</style>
