<script lang="ts">
    import Island from "#lib/components/layout/island.svelte";
    import SiteFooter from "#lib/components/layout/site-footer.svelte";
    import SiteHeader from "#lib/components/layout/site-header.svelte";
    import type { LayoutProps } from "./$types";

    let { data, children }: LayoutProps = $props();
</script>

<SiteHeader profile={data.profile} theme={data.theme} />
<Island>
    {@render children()}
    {#snippet footer()}
        <SiteFooter />
    {/snippet}
</Island>
