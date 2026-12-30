<script lang="ts">
    import Link from "~icons/ph/link-bold";
    import { enhance } from "$app/forms";
    import { resolve } from "$app/paths";
    import ActionCard from "#lib/components/config/action-card.svelte";
    import PageHeader from "#lib/components/layout/page-header.svelte";
    import RoleLinkRow from "#lib/components/config/role-link-row.svelte";
    import RoleMention from "#lib/components/discord/role-mention.svelte";
    import { submitAction } from "#lib/components/config/submit-action.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Counter from "#lib/components/ui/counter.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import Notice from "#lib/components/ui/notice.svelte";
    import Select from "#lib/components/ui/select.svelte";
    import { maxRoleLinks } from "#lib/utils/role-link.ts";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    const cards = $derived(data.cards ?? []);
    const count = $derived(cards.reduce((sum, card) => sum + card.links.length, 0));
    const full = $derived(count >= maxRoleLinks);

    let linkOpen = $state(false);
    let unlinkOpen = $state(false);
    let pending = $state(false);
    let botRoleId = $state("");
    let linkedRoleId = $state("");

    const card = $derived(cards.find((x) => x.role.id === botRoleId));
    const linked = $derived(card?.links.find((x) => x.id === linkedRoleId));
    const options = $derived(
        (data.linkable ?? [])
            .filter((role) => !card?.links.some((x) => x.id === role.id))
            .map((role) => ({ value: role.id, label: role.name })),
    );

    function openLink(roleId: string) {
        botRoleId = roleId;
        linkedRoleId = "";
        linkOpen = true;
    }

    function openUnlink(roleId: string, linkedId: string) {
        botRoleId = roleId;
        linkedRoleId = linkedId;
        unlinkOpen = true;
    }

    const submit = (success: string, ondone: () => void) =>
        submitAction({
            success,
            ondone,
            onstart: () => (pending = true),
            onend: () => (pending = false),
        });
</script>

<div class="role-links">
    <PageHeader
        title="Role links"
        description="A linked role gets mentioned too whenever Greg mentions his role in an alert."
    >
        {#snippet actions()}
            {#if data.roleManagement}
                <Counter used={count} max={maxRoleLinks} label="links" />
            {/if}
        {/snippet}
    </PageHeader>

    {#if !data.roleManagement}
        <ActionCard
            title="Role management is off"
            description="Role links need Gregs own roles, turn role management on to use them."
        >
            <Button href={resolve("/configuration/[guildId]/settings", { guildId: data.guildId })}>
                Open settings
            </Button>
        </ActionCard>
    {:else}
        {#if full}
            <Notice variant="warning">
                You have reached the maximum of {maxRoleLinks} links. Unlink a role to add a new one.
            </Notice>
        {/if}

        {#if cards.some((x) => x.role.missing)}
            <Notice variant="warning" title="Some of Gregs roles are missing">
                They were deleted in Discord. Turn role management off and on again in the
                <a href={resolve("/configuration/[guildId]/settings", { guildId: data.guildId })}>settings</a>
                to recreate them. This also removes all role links.
            </Notice>
        {/if}

        <ul class="rows">
            {#each cards as item, index (item.role.id)}
                <li>
                    <RoleLinkRow
                        role={item.role}
                        links={item.links}
                        isAlertRole={index === 0}
                        linkDisabled={full}
                        onlink={() => openLink(item.role.id)}
                        onunlink={(x: { id: string }) => openUnlink(item.role.id, x.id)}
                    />
                </li>
            {/each}
        </ul>
    {/if}
</div>

<Dialog bind:open={linkOpen} title="Link role">
    {#snippet description()}
        Mentioned together with
        {#if card}
            <RoleMention name={card.role.name} color={card.role.color} missing={card.role.missing} />
        {:else}
            this role
        {/if}
    {/snippet}
    <form
        id="link-form"
        method="POST"
        action="?/link"
        {@attach enhance(submit("Roles linked", () => (linkOpen = false)))}
    >
        <input type="hidden" name="botRoleId" value={botRoleId} />
        <Select
            label="Role"
            name="linkedRoleId"
            placeholder="Choose a role"
            bind:value={linkedRoleId}
            {options}
            searchable
        >
            {#snippet text(role: { label: string })}
                <RoleMention name={role.label} />
            {/snippet}
        </Select>
    </form>
    {#snippet footer()}
        <Button onclick={() => (linkOpen = false)}>Cancel</Button>
        <Button
            variant="primary"
            icon={Link}
            type="submit"
            form="link-form"
            disabled={!linkedRoleId || full}
            loading={pending}
        >
            Link roles
        </Button>
    {/snippet}
</Dialog>

<Dialog bind:open={unlinkOpen} title="Unlink roles?">
    {#if card && linked}
        <p class="confirm">
            <RoleMention name={linked.name} missing={linked.missing} />
            will no longer be mentioned together with
            <RoleMention name={card.role.name} color={card.role.color} missing={card.role.missing} />.
        </p>
    {/if}
    <form
        id="unlink-form"
        method="POST"
        action="?/unlink"
        {@attach enhance(submit("Roles unlinked", () => (unlinkOpen = false)))}
    >
        <input type="hidden" name="botRoleId" value={botRoleId} />
        <input type="hidden" name="linkedRoleId" value={linkedRoleId} />
    </form>
    {#snippet footer()}
        <Button onclick={() => (unlinkOpen = false)}>Cancel</Button>
        <Button variant="danger" type="submit" form="unlink-form" loading={pending}>Unlink roles</Button>
    {/snippet}
</Dialog>

<style>
    .role-links {
        --role-links-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--role-links-gap);
    }

    .rows {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-2);
        padding: 0;
        list-style: none;
    }

    .confirm {
        overflow-wrap: anywhere;
    }
</style>
