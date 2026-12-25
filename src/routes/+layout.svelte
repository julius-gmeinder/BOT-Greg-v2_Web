<script lang="ts">
    import "#lib/styles/app.css";
    import icon from "#lib/assets/icon.svg";
    import Toaster from "#lib/components/ui/toaster.svelte";
    import type { LayoutProps } from "./$types";

    let { children }: LayoutProps = $props();
</script>

<svelte:head>
    <link rel="icon" href={icon} />
</svelte:head>

{@render children()}
<Toaster />
