<script lang="ts">
    import Plus from "@lucide/svelte/icons/plus";
    import Save from "@lucide/svelte/icons/save";
    import Trash from "@lucide/svelte/icons/trash-2";
    import { page } from "$app/state";
    import ActionCard from "#lib/components/action-card.svelte";
    import ChannelMention from "#lib/components/channel-mention.svelte";
    import RoleMention from "#lib/components/role-mention.svelte";
    import ThemeToggle from "#lib/components/theme-toggle.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import Code from "#lib/components/ui/code.svelte";
    import Combobox from "#lib/components/ui/combobox.svelte";
    import Counter from "#lib/components/ui/counter.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import Notice from "#lib/components/ui/notice.svelte";
    import Select from "#lib/components/ui/select.svelte";
    import Switch from "#lib/components/ui/switch.svelte";
    import { showToast } from "#lib/components/ui/toast.svelte.ts";
    import Tooltip from "#lib/components/ui/tooltip.svelte";

    const themes = ["light", "dark"] as const;
    const variants = ["primary", "secondary", "tertiary", "ghost", "danger"] as const;
    const teams = ["Natus Vincere", "FaZe Clan", "Team Vitality", "G2 Esports", "MOUZ", "Team Spirit"];

    const channels = [
        { value: "", label: "Off" },
        { value: "1", label: "#cs2-matches" },
        { value: "2", label: "#staff-only", hint: "Greg cant write here" },
        { value: "3", label: "#a-very-long-channel-name-that-has-to-be-cut-off-somewhere-in-the-field" },
    ];
    const roles = [
        { value: "a", label: "Members" },
        { value: "b", label: "Moderators" },
    ];

    const manyChannels = Array.from({ length: 200 }, (_, index) => ({
        value: `many-${index}`,
        label: `cs2-channel-${index + 1}`,
        hint: index % 7 === 0 ? "Greg cant write here" : undefined,
    }));

    let checked = $state(true);
    let unchecked = $state(false);
    let channel = $state("1");
    let empty = $state("");
    let many = $state("many-120");
    let role = $state("a");
    let team = $state("");
    let other = $state("");
    let dialogOpen = $state(false);

    async function search(query: string) {
        await new Promise((resolve) => setTimeout(resolve, 400));
        return teams
            .filter((name) => name.toLowerCase().includes(query.toLowerCase()))
            .map((name) => ({ name, value: name }));
    }

    function fail(): Promise<never> {
        return Promise.reject(new Error("offline"));
    }
</script>

<svelte:head>
    <title>Styles | Greg</title>
</svelte:head>

<header class="top">
    <h1>Components</h1>
    <!-- dialogs, lists and toasts follow this one, they are rendered outside of the columns -->
    <ThemeToggle theme={page.data.theme ?? "system"} />
</header>

<main class="columns">
    {#each themes as theme (theme)}
        <section class="column" data-theme={theme}>
            <h2>{theme}</h2>

            <h3>Button</h3>
            {#each ["m", "s"] as const as size (size)}
                <div class="row">
                    {#each variants as variant (variant)}
                        <Button {variant} icon={Plus} {size}>{variant}</Button>
                    {/each}
                </div>
            {/each}
            <div class="row">
                {#each variants as variant (variant)}
                    <Button {variant} icon={Plus} disabled>disabled</Button>
                {/each}
            </div>
            <div class="row">
                <Button variant="primary" icon={Save} loading>Saving</Button>
                <Button loading>Loading</Button>
                <Button variant="primary" icon={Plus} href="#top">Add filter</Button>
                <Button href="#top" disabled>Disabled link</Button>
                <Button variant="ghost" aria-label="Delete"><Trash /></Button>
            </div>

            <h3>Switch</h3>
            <Switch bind:checked label="Match alerts" description="Greg posts when a match starts." />
            <Switch bind:checked={unchecked} label="Censor results" />
            <Switch checked label="Disabled on" disabled />
            <Switch checked={false} label="Disabled off" description="No effect right now." disabled />

            <h3>Select</h3>
            <Select bind:value={channel} options={channels} label="Channel" name="channel" />
            <Select bind:value={role} options={roles} label="Role">
                {#snippet text(option: { label: string })}
                    <RoleMention name={option.label} />
                {/snippet}
            </Select>
            <Select bind:value={many} options={manyChannels} label="Searchable" searchable>
                {#snippet text(option: { label: string })}
                    <ChannelMention name={option.label} />
                {/snippet}
            </Select>
            <Select bind:value={empty} options={roles} label="Placeholder" placeholder="Pick a role" />
            <Select bind:value={empty} options={[]} label="No options" />
            <Select value="1" options={channels} label="Error" error="This channel is missing." />
            <Select value="1" options={channels} label="Disabled" disabled />

            <h3>Combobox</h3>
            <Combobox bind:value={team} load={search} label="Team" name="team" />
            <Combobox bind:value={other} load={fail} label="Load failure" />
            <Combobox value="MOUZ" load={search} label="Disabled" disabled />

            <h3>Dialog, tooltip, toast</h3>
            <div class="row">
                <Button onclick={() => (dialogOpen = true)}>Open dialog</Button>
                <Dialog title="Delete filter?" description="Members lose the role of this filter.">
                    {#snippet trigger()}
                        <Button variant="danger">With trigger</Button>
                    {/snippet}
                    <p>This cannot be undone.</p>
                    {#snippet footer()}
                        <Button variant="danger">Delete</Button>
                    {/snippet}
                </Dialog>
                <Tooltip text="Greg needs the Manage Roles permission for this.">
                    <Badge variant="warning">hover me</Badge>
                </Tooltip>
                <Tooltip text="Removes the filter">
                    <Button variant="ghost" aria-label="Delete filter"><Trash /></Button>
                </Tooltip>
            </div>
            <div class="row">
                <Button onclick={() => showToast({ type: "success", message: "Saved." })}>Success toast</Button>
                <Button
                    onclick={() =>
                        showToast({ type: "error", message: "Greg isnt reachable right now, please try again." })}
                >
                    Error toast
                </Button>
            </div>

            <h3>Badge</h3>
            <div class="row">
                <Badge>neutral</Badge>
                <Badge variant="accent">accent</Badge>
                <Badge variant="success">success</Badge>
                <Badge variant="warning">warning</Badge>
                <Badge variant="danger">danger</Badge>
            </div>

            <h3>Counter</h3>
            <div class="row">
                <Counter used={3} max={20} label="filters" />
                <Button variant="primary" icon={Plus}>Add filter</Button>
            </div>

            <h3>Role mention</h3>
            <div class="row">
                <RoleMention name="Role of Greg" color={0xfbac18} />
                <RoleMention name="Other role" />
                <RoleMention name="Deleted role" missing />
            </div>

            <h3>Channel mention</h3>
            <div class="row">
                <ChannelMention name="cs2-matches" />
                <ChannelMention name={null} />
            </div>

            <h3>Card</h3>
            <Card title="Match alerts" description="Where Greg posts upcoming matches.">
                <p>#cs2-matches</p>
            </Card>
            <Card title="With actions and link" href="#top">
                {#snippet actions()}
                    <Button size="s">Delete</Button>
                {/snippet}
                <p>The whole card is clickable, the button stays its own thing.</p>
            </Card>
            <Card href="#top">
                <p>Link card without a title.</p>
            </Card>

            <ActionCard title="Role management is off" description="Role links need Gregs own roles.">
                <Button>Open settings</Button>
            </ActionCard>

            <h3>Notice</h3>
            <Notice>Without filters Greg alerts for every match.</Notice>
            <Notice variant="warning" title="Greg cant write here">
                Give him the permission to send messages in this channel.
                {#snippet actions()}
                    <Button size="s">Check again</Button>
                {/snippet}
            </Notice>
            <Notice variant="danger" title="Something went wrong">Discord isnt reachable right now.</Notice>

            <h3>Text</h3>
            <p>Body text with a <a href="#top">link</a> and <Code>/alerts config</Code>.</p>
        </section>
    {/each}
</main>

<Dialog bind:open={dialogOpen} title="Save changes?" description="This is what will change.">
    <Select bind:value={channel} options={channels} label="Select inside a dialog" />
    <Select bind:value={many} options={manyChannels} label="Searchable inside a dialog" searchable />
    <Combobox bind:value={team} load={search} label="Combobox inside a dialog" />
    {#each { length: 12 }, index (index)}
        <p>result alerts: off → #cs2-results ({index + 1})</p>
    {/each}
    {#snippet footer()}
        <Button onclick={() => (dialogOpen = false)}>Cancel</Button>
        <Button variant="primary" icon={Save} onclick={() => (dialogOpen = false)}>Save</Button>
    {/snippet}
</Dialog>

<style>
    .top {
        --styles-padding: var(--space-5);

        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: var(--styles-padding);
    }

    .columns {
        --styles-column-min: 20rem;
        --styles-gap: var(--space-4);
        --styles-padding: var(--space-5);

        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(var(--styles-column-min), 100%), 1fr));
    }

    .column {
        display: flex;
        flex-direction: column;
        gap: var(--styles-gap);
        min-width: 0;
        padding: var(--styles-padding);
        background: var(--color-bg);
        color: var(--color-text);
    }

    .column h3 {
        margin-top: var(--styles-gap);
    }

    .row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
    }
</style>
