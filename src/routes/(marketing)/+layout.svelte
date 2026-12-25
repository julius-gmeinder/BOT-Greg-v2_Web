<script lang="ts">
    import SiteFooter from "#lib/components/site-footer.svelte";
    import SiteHeader from "#lib/components/site-header.svelte";
    import type { LayoutProps } from "./$types";

    let { data, children }: LayoutProps = $props();
</script>

<SiteHeader profile={data.profile} theme={data.theme} />
<main id="main" tabindex="-1">
    {@render children()}
</main>
<SiteFooter />

<style>
    main:focus {
        outline: none;
    }
</style>
