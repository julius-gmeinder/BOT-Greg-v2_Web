<script lang="ts">
    import Link from "~icons/ph/link-bold";
    import RoleMention from "#lib/components/discord/role-mention.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Row from "#lib/components/ui/row.svelte";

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

<Row>
    <div class="text">
        <h2 class="title">
            <RoleMention name={role.name} color={role.color} missing={role.missing} />
            {#if isAlertRole}
                <span class="note">every alert</span>
            {/if}
        </h2>
        {#if links.length}
            <ul class="links">
                {#each links as linked (linked.id)}
                    <li>
                        <RoleMention
                            name={linked.name}
                            missing={linked.missing}
                            onremove={() => onunlink(linked)}
                            removeLabel="Unlink {spoken(linked)} from {spoken(role)}"
                        />
                    </li>
                {/each}
            </ul>
        {:else}
            <p class="note">No linked roles yet</p>
        {/if}
    </div>
    <Button
        size="s"
        icon={Link}
        disabled={linkDisabled || role.missing}
        aria-label="Link role to {spoken(role)}"
        onclick={onlink}
    >
        Link role
    </Button>
</Row>

<style>
    .text {
        display: grid;
        gap: var(--space-2);
        min-width: 0;
    }

    .title,
    .links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        min-width: 0;
    }

    .title {
        font-size: var(--font-size-m);
    }

    .links {
        padding: 0;
        list-style: none;
    }

    .note {
        color: var(--color-text-muted);
        /* also upright inside of the heading */
        font-family: var(--font-sans);
        font-size: var(--font-size-s);
        font-style: normal;
        font-weight: var(--font-weight-regular);
        letter-spacing: normal;
        text-transform: none;
    }
</style>
