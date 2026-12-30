<script lang="ts">
    import { page } from "$app/state";
    import ErrorView from "#lib/components/layout/error-view.svelte";
    import Island from "#lib/components/layout/island.svelte";
    import SiteHeader from "#lib/components/layout/site-header.svelte";
    import type { ErrorProps } from "./$types";

    let { error }: ErrorProps = $props();
</script>

<SiteHeader profile={page.data.profile ?? null} theme={page.data.theme ?? "system"} />
<Island>
    <ErrorView {error} />
</Island>
