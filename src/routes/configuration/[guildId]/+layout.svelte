<script lang="ts">
    import Sidebar from "#lib/components/sidebar.svelte";
    import SkipLink from "#lib/components/skip-link.svelte";
    import type { LayoutProps } from "./$types";

    let { data, children }: LayoutProps = $props();
</script>

<SkipLink />
<div class="config">
    <Sidebar guild={data.guild} guilds={data.guilds} profile={data.profile} theme={data.theme} />
    <main id="main" tabindex="-1">
        <!-- a new server starts with fresh pages, nothing typed or toggled carries over -->
        {#key data.guild.id}
            {@render children()}
        {/key}
    </main>
</div>

<style>
    .config {
        --config-sidebar-width: 16rem;
        --config-padding: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
    }

    main {
        width: 100%;
        max-width: var(--size-content);
        min-width: 0;
        margin: 0 auto;
        padding: var(--config-padding);
    }

    main:focus {
        outline: none;
    }

    @media (min-width: 52rem) {
        .config {
            --config-padding: var(--space-6);

            grid-template-columns: var(--config-sidebar-width) minmax(0, 1fr);
            align-content: stretch;
            min-height: 100vh;
            min-height: 100dvh;
        }
    }
</style>
