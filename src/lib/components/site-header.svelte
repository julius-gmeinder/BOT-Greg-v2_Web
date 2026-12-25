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
</script>

<SkipLink />
<header class="site-header">
    <div class="inner">
        <Brand />
        <nav aria-label="Main">
            <ul class="links">
                <li><a class="link" href="{resolve('/(marketing)')}#features">Features</a></li>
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
                        aria-current={path.startsWith("/configuration") ? "page" : undefined}
                    >
                        Configuration
                    </a>
                </li>
            </ul>
        </nav>
        <div class="account">
            <ThemeToggle theme={currentTheme(theme)} />
            {#if profile}
                <Profile {profile} compact />
            {:else}
                <!-- /login is an endpoint, not a page -->
                <Button href="/login" data-sveltekit-reload size="s">
                    <LogIn aria-hidden="true" />
                    Log in
                </Button>
            {/if}
        </div>
    </div>
</header>

<style>
    .site-header {
        --site-header-bg: var(--color-surface);
        --site-header-border: var(--color-border);
        --site-header-gap: var(--space-5);
        --site-header-padding: var(--space-2) var(--space-4);
        --site-header-link-text: var(--color-text-muted);
        --site-header-link-text-hover: var(--color-text);
        --site-header-link-mark: var(--color-accent);

        padding: var(--site-header-padding);
        border-bottom: var(--border-width) solid var(--site-header-border);
        background: var(--site-header-bg);
    }

    .inner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2) var(--site-header-gap);
        max-width: var(--size-content);
        margin: 0 auto;
    }

    .links {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4);
    }

    .link {
        display: inline-flex;
        align-items: center;
        min-height: var(--size-hit);
        border-block: var(--focus-width) solid transparent;
        color: var(--site-header-link-text);
        font-weight: var(--font-weight-medium);
        text-decoration: none;
    }

    .link:hover,
    .link[aria-current] {
        color: var(--site-header-link-text-hover);
    }

    .link[aria-current] {
        border-bottom-color: var(--site-header-link-mark);
    }

    .account {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        max-width: 100%;
        margin-inline-start: auto;
    }

    /* two rows: the links get the second one */
    @media (max-width: 40rem) {
        .inner {
            column-gap: var(--space-2);
        }

        nav {
            order: 1;
            width: 100%;
        }
    }
</style>
