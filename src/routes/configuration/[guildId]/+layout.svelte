<script lang="ts">
    import Island from "#lib/components/island.svelte";
    import Sidebar from "#lib/components/sidebar.svelte";
    import SkipLink from "#lib/components/skip-link.svelte";
    import type { LayoutProps } from "./$types";

    let { data, children }: LayoutProps = $props();
</script>

<SkipLink />
<div class="config">
    <Sidebar guild={data.guild} guilds={data.guilds} profile={data.profile} theme={data.theme} />
    <Island>
        <div class="content">
            <!-- a new server starts with fresh pages, nothing typed or toggled carries over -->
            {#key data.guild.id}
                {@render children()}
            {/key}
        </div>
    </Island>
</div>

<style>
    .config {
        --config-sidebar-width: 16rem;
        --config-padding: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
    }

    .content {
        width: 100%;
        max-width: var(--size-content);
        margin: 0 auto;
        padding: var(--config-padding);
    }

    @media (min-width: 52rem) {
        .config {
            --config-padding: var(--space-6);
            --island-top: var(--space-frame);
            --island-left: var(--config-sidebar-width);
            --island-margin: var(--space-frame) var(--space-frame) var(--space-frame) 0;

            grid-template-columns: var(--config-sidebar-width) minmax(0, 1fr);
        }
    }
</style>
