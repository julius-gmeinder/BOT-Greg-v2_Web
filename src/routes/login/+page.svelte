<script lang="ts">
    import { refreshAll } from "$app/navigation";
    import { onMount } from "svelte";
    import LogIn from "~icons/ph/sign-in-bold";
    import Island from "#lib/components/layout/island.svelte";
    import PageMeta from "#lib/components/layout/page-meta.svelte";
    import SiteHeader from "#lib/components/layout/site-header.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // the session ended while the website was open, the layout still has the old profile
    onMount(() => {
        if (data.profile) {
            void refreshAll();
        }
    });
</script>

<PageMeta title="Log in · BOT Greg" description="Log in with Discord to set up Greg on your servers." />

<SiteHeader profile={null} theme={data.theme} />
<Island>
    <div class="login">
        <h1>Your servers</h1>
        <p>
            Log in with Discord to manage your servers and configure Greg.<br />
            Pick the channels, set the filters, and Greg does the rest.
        </p>
        <Button variant="primary" icon={LogIn} href={data.loginUrl} data-sveltekit-reload>Log in with Discord</Button>
    </div>
</Island>

<style>
    /* same place as in the configuration, so the headline does not move after the login */
    .login {
        --login-gap: var(--space-3);

        display: grid;
        justify-items: start;
        gap: var(--login-gap);
        max-width: var(--size-config);
        margin: 0 auto;
        padding: var(--space-7) var(--space-4);
    }

    p {
        margin-bottom: var(--space-3);
        color: var(--color-text-muted);
        font-size: var(--font-size-l);
    }
</style>
