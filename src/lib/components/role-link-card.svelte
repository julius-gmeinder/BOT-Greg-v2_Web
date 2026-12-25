<script lang="ts">
    import Link from "@lucide/svelte/icons/link";
    import Unlink from "@lucide/svelte/icons/unlink";
    import RoleChip from "#lib/components/role-chip.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Card from "#lib/components/ui/card.svelte";

    type LinkRole = {
        id: string;
        name: string;
        color: number;
        missing: boolean;
    };

    type Props = {
        role: LinkRole;
        links: LinkRole[];
        isAlertRole?: boolean;
        linkDisabled?: boolean;
        onlink: () => void;
        onunlink: (linked: LinkRole) => void;
    };

    let { role, links, isAlertRole = false, linkDisabled = false, onlink, onunlink }: Props = $props();

    // two deleted roles look the same, only the id tells them apart for a screen reader
    function spoken(x: LinkRole) {
        return x.missing ? `deleted role ${x.id}` : x.name;
    }
</script>

<Card>
    <div class="role-link-card">
        <div class="header">
            <h2 class="title">
                <RoleChip name={role.name} color={role.color} missing={role.missing} />
                {#if isAlertRole}
                    <Badge>every alert</Badge>
                {/if}
            </h2>
            <Button
                size="s"
                disabled={linkDisabled || role.missing}
                aria-label="Link role to {spoken(role)}"
                onclick={onlink}
            >
                <Link aria-hidden="true" /> Link role
            </Button>
        </div>
        {#if links.length}
            <ul class="links">
                {#each links as linked (linked.id)}
                    <li class="item">
                        <RoleChip name={linked.name} color={linked.color} missing={linked.missing} />
                        <Button
                            variant="ghost"
                            size="s"
                            aria-label="Unlink {spoken(linked)} from {spoken(role)}"
                            title="Unlink"
                            onclick={() => onunlink(linked)}
                        >
                            <Unlink aria-hidden="true" />
                        </Button>
                    </li>
                {/each}
            </ul>
        {:else}
            <p class="empty">No linked roles yet</p>
        {/if}
    </div>
</Card>

<style>
    .role-link-card {
        --role-link-card-gap: var(--space-3);
        --role-link-card-title-size: var(--font-size-l);
        --role-link-card-item-bg: var(--color-surface-subtle);
        --role-link-card-item-radius: var(--radius-m);
        --role-link-card-item-padding: var(--space-1) var(--space-2) var(--space-1) var(--space-3);
        --role-link-card-empty-text: var(--color-text-muted);

        display: grid;
        gap: var(--role-link-card-gap);
        min-width: 0;
    }

    .header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--role-link-card-gap);
    }

    .title {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
        font-size: var(--role-link-card-title-size);
    }

    .links {
        display: grid;
        gap: var(--space-2);
        padding: 0;
        list-style: none;
    }

    .item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--role-link-card-gap);
        padding: var(--role-link-card-item-padding);
        border-radius: var(--role-link-card-item-radius);
        background: var(--role-link-card-item-bg);
    }

    .empty {
        color: var(--role-link-card-empty-text);
    }
</style>
