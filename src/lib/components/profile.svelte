<script lang="ts">
    import LogOut from "@lucide/svelte/icons/log-out";
    import Menu from "#lib/components/ui/menu.svelte";
    import MenuItem from "#lib/components/ui/menu-item.svelte";
    import type { Profile } from "#lib/models/index.ts";

    type Props = {
        profile: Profile;
    };

    let { profile }: Props = $props();

    let logoutForm: HTMLFormElement;
</script>

<Menu label="Account of {profile.name}" heading={profile.name}>
    {#snippet trigger()}
        <img class="avatar" src={profile.avatarUrl} alt="" width="32" height="32" />
    {/snippet}

    <MenuItem onselect={() => logoutForm.requestSubmit()}>
        <LogOut aria-hidden="true" />
        Log out
    </MenuItem>
</Menu>
<!-- outside of the menu, which is removed from the page as soon as an item is chosen -->
<form bind:this={logoutForm} method="POST" action="/logout" hidden></form>

<style>
    .avatar {
        --profile-avatar-size: var(--size-control-s);
        --profile-avatar-bg: var(--color-surface-active);

        width: var(--profile-avatar-size);
        height: var(--profile-avatar-size);
        border-radius: var(--radius-round);
        background: var(--profile-avatar-bg);
    }
</style>
