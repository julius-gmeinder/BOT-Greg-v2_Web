<script lang="ts">
    import { page } from "$app/state";
    import ErrorView from "#lib/components/error-view.svelte";
    import SiteHeader from "#lib/components/site-header.svelte";
    import type { ErrorProps } from "./$types";

    let { error }: ErrorProps = $props();
</script>

<SiteHeader profile={page.data.profile ?? null} theme={page.data.theme ?? "system"} />
<main id="main" tabindex="-1">
    <ErrorView {error} />
</main>

<style>
    main:focus {
        outline: none;
    }
</style>
