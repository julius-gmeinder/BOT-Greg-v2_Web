<script lang="ts">
    import { resolve } from "$app/paths";
    import { page } from "$app/state";
    import type { LayoutProps } from "./$types";

    let { children }: LayoutProps = $props();

    const documents = [
        { route: "/(marketing)/legal/terms", label: "Terms of Service" },
        { route: "/(marketing)/legal/privacy", label: "Privacy Policy" },
    ] as const;
</script>

<div class="legal">
    <nav aria-label="Legal documents">
        {#each documents as { route, label } (route)}
            <a href={resolve(route)} aria-current={page.url.pathname === resolve(route) ? "page" : undefined}>
                {label}
            </a>
        {/each}
    </nav>
    <article>
        {@render children()}
    </article>
</div>

<style>
    .legal {
        --legal-width: 42rem;

        width: 100%;
        max-width: var(--legal-width);
        margin: 0 auto;
        padding: var(--space-6) var(--space-4) 0;
    }

    nav {
        display: flex;
        flex-wrap: wrap;
        column-gap: var(--space-5);
        margin-bottom: var(--space-6);
        border-bottom: var(--border-width) solid var(--color-border);
    }

    nav a {
        display: inline-flex;
        align-items: center;
        min-height: var(--size-control-m);
        border-bottom: var(--focus-width) solid transparent;
        color: var(--color-text-muted);
        text-decoration: none;
    }

    nav a:hover {
        color: var(--color-text);
    }

    nav a[aria-current="page"] {
        border-bottom-color: var(--color-accent);
        color: var(--color-text);
        font-weight: var(--font-weight-medium);
    }

    article :global(i) {
        display: block;
        margin: var(--space-2) 0 var(--space-5);
        color: var(--color-text-muted);
        font-size: var(--font-size-s);
    }

    article :global(ol) {
        padding-left: var(--space-5);
    }

    article :global(ol > li) {
        margin-top: var(--space-6);
    }

    article :global(ol > li::marker) {
        font-family: var(--font-display);
        font-style: var(--font-style-display);
        text-transform: var(--text-transform-display);
        font-size: var(--font-size-l);
        font-weight: var(--font-weight-bold);
    }

    article :global(h2) {
        margin-bottom: var(--space-2);
        font-size: var(--font-size-l);
    }

    article :global(ul) {
        margin-top: var(--space-2);
        padding-left: var(--space-5);
        list-style: disc;
    }

    article :global(p + p),
    article :global(ul + p) {
        margin-top: var(--space-3);
    }
</style>
