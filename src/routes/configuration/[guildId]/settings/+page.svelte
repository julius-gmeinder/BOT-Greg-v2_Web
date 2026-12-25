<script lang="ts">
    import type { PageProps } from "./$types";
    import { enhance } from "$app/forms";
    import PageHeader from "#lib/components/page-header.svelte";
    import SaveBar from "#lib/components/save-bar.svelte";
    import SettingRow from "#lib/components/setting-row.svelte";
    import { submitAction } from "#lib/components/submit-action.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import type { GuildSettings } from "#lib/models/index.ts";
    import { buildDiff } from "#lib/utils/diff.ts";
    import { mentionSettings, settingInfos } from "#lib/utils/settings.ts";

    let { data }: PageProps = $props();

    // the current selection, starts over whenever new data arrives
    let values = $derived<GuildSettings>({ ...data.settings });

    let resetOpen = $state(false);
    let resetting = $state(false);

    const changed = $derived(settingInfos.filter(({ key }) => values[key] !== data.settings[key]));
    const fields = $derived(Object.fromEntries(changed.map(({ key }) => [key, String(values[key])])));
    const diff = $derived(buildDiff(toDiffFields(data.settings), toDiffFields(values)));

    const notes = $derived.by(() => {
        if (values.roleManagement === data.settings.roleManagement) return [];

        if (values.roleManagement) return [`Greg creates ${countRoles(data.filterCount + 1)}`];

        const deleted = data.roleCount > 0 ? [`Greg deletes ${countRoles(data.roleCount)}, members lose them`] : [];

        return [...deleted, "Your role links get removed too"];
    });

    function toDiffFields(settings: GuildSettings) {
        return settingInfos.map(({ key, title }) => ({ label: title, value: settings[key] ? "on" : "off" }));
    }

    function countRoles(count: number): string {
        return count === 1 ? "1 role" : `${count} roles`;
    }

    function discard() {
        values = { ...data.settings };
    }
</script>

<div class="settings">
    <PageHeader title="Settings" description="How Greg behaves on this server." />

    <Card>
        <div class="rows">
            {#each settingInfos as info (info.key)}
                <SettingRow
                    {...info}
                    checked={values[info.key]}
                    onchange={(checked: boolean) => (values = { ...values, [info.key]: checked })}
                    note={mentionSettings.includes(info.key) && !values.roleManagement
                        ? "No effect while role management is off"
                        : undefined}
                />
            {/each}
        </div>
    </Card>

    <SaveBar {diff} action="?/save" {fields} {notes} onreset={discard} />

    <section class="danger-zone" aria-labelledby="reset-title">
        <div class="danger-text">
            <h2 id="reset-title">Reset configuration</h2>
            <p>Puts this server back to how it was when Greg joined. This can not be undone.</p>
        </div>
        <Button variant="danger" onclick={() => (resetOpen = true)}>Reset</Button>
    </section>
</div>

<Dialog bind:open={resetOpen} title="Reset configuration?" description="This can not be undone.">
    <p>This gets reset:</p>
    <ul class="reset-list">
        <li>Both alert channels, so no alerts are sent until you pick them again</li>
        <li>All filters, only the default filter (matches covered by HLTV) comes back</li>
        <li>All settings, including role management (off)</li>
        <li>All role links</li>
        {#if data.roleCount > 0}
            <li>Greg deletes {countRoles(data.roleCount)}, members lose them</li>
        {/if}
    </ul>
    {#if diff.length > 0}
        <p>Your unsaved changes are dropped.</p>
    {/if}

    {#snippet footer()}
        <Button onclick={() => (resetOpen = false)}>Cancel</Button>
        <form
            method="POST"
            action="?/reset"
            {@attach enhance(
                submitAction({
                    success: "Configuration reset",
                    onstart: () => (resetting = true),
                    onend: () => (resetting = false),
                    ondone: () => {
                        resetOpen = false;
                        discard();
                    },
                }),
            )}
        >
            <Button type="submit" variant="danger" loading={resetting}>Reset configuration</Button>
        </form>
    {/snippet}
</Dialog>

<style>
    .settings {
        --settings-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--settings-gap);
    }

    .rows {
        --settings-row-border: var(--color-border);

        display: grid;
    }

    .rows > :global(* + *) {
        border-top: var(--border-width) solid var(--settings-row-border);
    }

    .danger-zone {
        --danger-zone-border: var(--color-danger);
        --danger-zone-title-size: var(--font-size-l);
        --danger-zone-text: var(--color-text-muted);

        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-4);
        padding: var(--space-5);
        border: var(--border-width) solid var(--danger-zone-border);
        border-radius: var(--radius-l);
    }

    .danger-text {
        display: grid;
        flex: 1 1 14rem;
        gap: var(--space-1);
        min-width: 0;
    }

    .danger-text h2 {
        font-size: var(--danger-zone-title-size);
    }

    .danger-text p {
        color: var(--danger-zone-text);
    }

    .reset-list {
        display: grid;
        gap: var(--space-1);
        padding-left: var(--space-5);
        list-style: disc;
    }
</style>
