<script lang="ts">
    import Island from "#lib/components/island.svelte";
    import SiteFooter from "#lib/components/site-footer.svelte";
    import SiteHeader from "#lib/components/site-header.svelte";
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
