<script lang="ts">
    import ErrorView from "#lib/components/layout/error-view.svelte";
    import type { ErrorProps } from "./$types";

    // a failing page keeps the sidebar, only a failing layout ends up in the root error page
    let { error }: ErrorProps = $props();
</script>

<ErrorView {error} />
