<script lang="ts">
    import type { Snippet } from "svelte";
    import { enhance } from "$app/forms";
    import { beforeNavigate, goto } from "$app/navigation";
    import ArrowRight from "~icons/ph/arrow-right-bold";
    import Save from "~icons/ph/floppy-disk-bold";
    import { submitAction } from "#lib/components/config/submit-action.ts";
    import Button from "#lib/components/ui/button.svelte";
    import Dialog from "#lib/components/ui/dialog.svelte";
    import type { DiffEntry } from "#lib/models/index.ts";

    type Props = {
        diff: DiffEntry[];
        action: string;
        fields: Record<string, string>;
        onreset: () => void;
        notes?: string[];
        // why saving is not possible right now, shown in the bar
        blocked?: string;
        // how a value of the diff looks, default = its text
        value?: Snippet<[string]>;
    };

    let { diff, action, fields, onreset, notes = [], blocked, value: valueOf }: Props = $props();

    let open = $state(false);
    let saving = $state(false);
    let leaveOpen = $state(false);
    // continues the navigation the dialog stopped
    let leave = () => {};
    let leaving = false;

    const count = $derived(diff.length);

    beforeNavigate(navigation => {
        if (count === 0 || leaving) {
            return;
        }

        // closing the tab or leaving the site: cancel() makes the browser ask, a page can not show its own dialog there
        navigation.cancel();

        if (navigation.type === "leave" || !navigation.to) {
            return;
        }

        const { url } = navigation.to;

        leave = () => {
            leaving = true;
            leaveOpen = false;

            if (navigation.type === "popstate") {
                history.go(navigation.delta);
            } else if (navigation.willUnload) {
                window.location.href = url.href;
            } else {
                // the url comes from a link that is already resolved
                // eslint-disable-next-line svelte/no-navigation-without-resolve
                void goto(url);
            }
        };
        leaveOpen = true;
    });
</script>

{#if count > 0}
    <div class="save-bar" role="region" aria-label="Unsaved changes">
        <div class="status">
            <p class="count" aria-live="polite">{count} unsaved {count === 1 ? "change" : "changes"}</p>
            {#if blocked}
                <p class="blocked">{blocked}</p>
            {/if}
        </div>
        <div class="buttons">
            <Button disabled={saving} onclick={onreset}>Discard</Button>
            <Button
                variant="primary"
                icon={Save}
                disabled={Boolean(blocked)}
                loading={saving}
                onclick={() => (open = true)}
            >
                Save
            </Button>
        </div>
    </div>
{/if}

{#snippet show(text: string)}
    {#if valueOf}{@render valueOf(text)}{:else}{text}{/if}
{/snippet}

<Dialog bind:open title="Save changes?">
    <dl class="diff">
        {#each diff as entry (entry.label)}
            <div class="entry">
                <dt>{entry.label}</dt>
                <dd>
                    <span class="before">{@render show(entry.before)}</span>
                    <span class="arrow" aria-hidden="true"><ArrowRight /></span>
                    <span class="visually-hidden">changes to</span>
                    <span class="after">{@render show(entry.after)}</span>
                </dd>
            </div>
        {/each}
    </dl>
    {#if notes.length > 0}
        <ul class="notes">
            {#each notes as note (note)}
                <li>{note}</li>
            {/each}
        </ul>
    {/if}
    {#snippet footer()}
        <form
            method="POST"
            {action}
            class="confirm"
            {@attach enhance(
                submitAction({
                    success: "Saved",
                    onstart: () => (saving = true),
                    onend: () => (saving = false),
                    ondone: () => (open = false),
                    onredirect: () => (leaving = true)
                })
            )}
        >
            {#each Object.entries(fields) as [name, value] (name)}
                <input type="hidden" {name} {value} />
            {/each}
            <Button variant="ghost" onclick={() => (open = false)}>Cancel</Button>
            <Button type="submit" variant="primary" icon={Save} loading={saving}>Save</Button>
        </form>
    {/snippet}
</Dialog>

<Dialog bind:open={leaveOpen} title="Leave without saving?">
    <p>{count === 1 ? "Your unsaved change gets" : `Your ${count} unsaved changes get`} lost.</p>
    {#snippet footer()}
        <Button onclick={() => (leaveOpen = false)}>Keep editing</Button>
        <Button variant="danger" onclick={() => leave()}>Leave</Button>
    {/snippet}
</Dialog>

<style>
    .save-bar {
        /* one layer above the cards it floats over */
        --save-bar-bg: var(--color-surface-raised);
        --save-bar-border: var(--color-border-popup);
        --save-bar-radius: var(--radius-l);
        --save-bar-shadow: var(--shadow-popup);
        --save-bar-padding: var(--space-3) var(--space-4);
        --save-bar-gap: var(--space-3);
        --save-bar-offset: calc(var(--space-frame) + var(--space-4));
        --save-bar-blocked-text: var(--color-danger-text);
        --save-bar-blocked-size: var(--font-size-s);

        position: sticky;
        bottom: var(--save-bar-offset);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--save-bar-gap);
        padding: var(--save-bar-padding);
        border: var(--border-width) solid var(--save-bar-border);
        border-radius: var(--save-bar-radius);
        background: var(--save-bar-bg);
        box-shadow: var(--save-bar-shadow);
        animation: save-bar-in var(--duration-normal) var(--easing);
    }

    @keyframes save-bar-in {
        from {
            opacity: 0;
            translate: 0 var(--space-4);
        }
    }

    .status {
        min-width: 0;
    }

    .count {
        font-weight: var(--font-weight-medium);
    }

    .blocked {
        color: var(--save-bar-blocked-text);
        font-size: var(--save-bar-blocked-size);
    }

    .buttons,
    .confirm {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: var(--space-2);
        margin-inline-start: auto;
    }

    /* rendered in the dialog, which is a portal */
    .diff {
        --diff-gap: var(--space-3);
        --diff-label-text: var(--color-text-muted);
        --diff-label-size: var(--font-size-s);
        --diff-before-text: var(--color-text-muted);
        --diff-arrow-size: var(--size-icon-m);

        display: grid;
        gap: var(--diff-gap);
    }

    .entry {
        min-width: 0;
    }

    dt {
        color: var(--diff-label-text);
        font-size: var(--diff-label-size);
    }

    dd {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        overflow-wrap: anywhere;
    }

    .before {
        color: var(--diff-before-text);
    }

    .after {
        font-weight: var(--font-weight-medium);
    }

    .arrow {
        display: inline-flex;
    }

    .arrow :global(svg) {
        width: var(--diff-arrow-size);
        height: var(--diff-arrow-size);
    }

    .notes {
        --notes-text: var(--color-text-muted);

        display: grid;
        gap: var(--space-2);
        padding-inline-start: var(--space-4);
        color: var(--notes-text);
        list-style: disc;
    }
</style>
