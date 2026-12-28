<!-- a role the way discord shows a mention. Every role name in the app goes through this -->
<script lang="ts">
    import X from "@lucide/svelte/icons/x";
    import Mention from "#lib/components/ui/mention.svelte";

    type Props = {
        name: string;
        // only for the roles of Greg, all others look like a channel. 0 = no color
        color?: number;
        // the role does not exist in discord anymore
        missing?: boolean;
        // adds an x
        onremove?: () => void;
        removeLabel?: string;
    };

    let { name, color = 0, missing = false, onremove, removeLabel }: Props = $props();

    const hex = $derived(color ? `#${color.toString(16).padStart(6, "0")}` : undefined);
</script>

<Mention color={hex} {missing}>
    @{name}{#if onremove}<button
            type="button"
            class="remove"
            aria-label={removeLabel}
            title={removeLabel}
            onclick={onremove}
        >
            <X aria-hidden="true" />
        </button>{/if}
</Mention>

<style>
    .remove {
        --remove-size: var(--size-icon-m);
        --remove-hit-offset: calc((1.5rem - var(--remove-size)) / -2);

        position: relative;
        display: inline-flex;
        margin-inline-start: var(--space-1);
        border-radius: var(--radius-s);
        color: inherit;
        vertical-align: text-bottom;
    }

    .remove:hover {
        color: var(--color-text);
    }

    /* bigger hit area than the visible icon */
    .remove::after {
        content: "";
        position: absolute;
        inset: var(--remove-hit-offset);
    }

    .remove :global(svg) {
        width: var(--remove-size);
        height: var(--remove-size);
    }
</style>
