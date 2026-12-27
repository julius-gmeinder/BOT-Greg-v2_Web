<script lang="ts">
    import ExternalLink from "@lucide/svelte/icons/external-link";
    import LogIn from "@lucide/svelte/icons/log-in";
    import { onMount } from "svelte";
    import { refreshAll } from "$app/navigation";
    import { resolve } from "$app/paths";
    import Island from "#lib/components/island.svelte";
    import PageMeta from "#lib/components/page-meta.svelte";
    import SiteHeader from "#lib/components/site-header.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // the session ended while the website was open, the layout still has the old profile
    onMount(() => {
        if (data.profile) void refreshAll();
    });
</script>

<PageMeta title="Log in · Greg" description="Log in with Discord to set up Greg on your servers." />

<SiteHeader profile={null} theme={data.theme} />
<Island>
    <div class="login">
        <h1>Log in to manage your servers</h1>
        <p class="text">
            Tell Greg where to post and which matches are worth it. You can set him up on every server you are an admin
            of.
        </p>
        <div class="actions">
            <Button variant="primary" icon={LogIn} href={data.loginUrl} data-sveltekit-reload>
                Log in with Discord
            </Button>
            <Button icon={ExternalLink} href={data.inviteUrl} target="_blank" rel="noreferrer">Add to Discord</Button>
        </div>
        <p class="note">
            Discord only shares your name, your avatar and the list of your servers. The login gives no access to your
            messages. The details are in the <a href={resolve("/(marketing)/(legal)/privacy")}>Privacy Policy</a>.
        </p>
    </div>
</Island>

<style>
    .login {
        --login-width: 32rem;
        --login-gap: var(--space-4);
        --login-muted: var(--color-text-muted);

        display: grid;
        gap: var(--login-gap);
        max-width: var(--login-width);
        margin: 0 auto;
        padding: var(--space-8) var(--space-4);
    }

    .text {
        color: var(--login-muted);
        font-size: var(--font-size-l);
    }

    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-3);
    }

    .note {
        margin-top: var(--space-4);
        color: var(--login-muted);
        font-size: var(--font-size-s);
    }
</style>
