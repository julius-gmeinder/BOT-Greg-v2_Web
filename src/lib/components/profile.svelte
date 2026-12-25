<script lang="ts">
    import LogOut from "@lucide/svelte/icons/log-out";
    import Button from "#lib/components/ui/button.svelte";
    import type { Profile } from "#lib/models/index.ts";

    type Props = {
        profile: Profile;
        // hides the name on narrow screens, the avatar stays
        compact?: boolean;
    };

    let { profile, compact = false }: Props = $props();
</script>

<div class={["profile", { compact }]}>
    <img class="avatar" src={profile.avatarUrl} alt="" width="32" height="32" />
    <span class="name">{profile.name}</span>
    <form method="POST" action="/logout">
        <Button type="submit" variant="ghost" size="s" aria-label="Log out" title="Log out">
            <LogOut aria-hidden="true" />
        </Button>
    </form>
</div>

<style>
    .profile {
        --profile-gap: var(--space-2);
        --profile-avatar-size: var(--size-control-s);
        --profile-avatar-bg: var(--color-surface-active);
        --profile-name-size: var(--font-size-s);
        --profile-name-weight: var(--font-weight-medium);

        display: flex;
        align-items: center;
        gap: var(--profile-gap);
        min-width: 0;
    }

    .avatar {
        flex-shrink: 0;
        width: var(--profile-avatar-size);
        height: var(--profile-avatar-size);
        border-radius: var(--radius-round);
        background: var(--profile-avatar-bg);
    }

    .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        font-size: var(--profile-name-size);
        font-weight: var(--profile-name-weight);
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* still read out by screen readers */
    @media (max-width: 40rem) {
        .compact .name {
            position: absolute;
            width: 1px;
            height: 1px;
            clip-path: inset(50%);
        }
    }
</style>
