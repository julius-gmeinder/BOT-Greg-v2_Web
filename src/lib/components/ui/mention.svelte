<!-- the box of a mention in discord, for role-mention and channel-mention -->
<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        // css color of the text, the box is a tint of it. Blue without one, like in discord
        color?: string;
        // does not exist in discord anymore
        missing?: boolean;
        children: Snippet;
    };

    let { color, missing = false, children }: Props = $props();
</script>

<span class={["mention", { missing }]} style:--mention-color={missing ? undefined : color}>{@render children()}</span>

<style>
    .mention {
        /* like discord: the text has the color, the box is a tint of it */
        --mention-text: var(--mention-color, var(--color-link));
        --mention-tint: 18%;
        --mention-bg: color-mix(in srgb, var(--mention-text) var(--mention-tint), transparent);
        --mention-padding: 0.0625rem var(--space-1);
        --mention-radius: var(--radius-s);

        padding: var(--mention-padding);
        border-radius: var(--mention-radius);
        background: var(--mention-bg);
        /* every line of a long name gets its own box */
        box-decoration-break: clone;
        color: var(--mention-text);
        /* also upright inside of a heading */
        font-family: var(--font-sans);
        font-style: normal;
        font-weight: var(--font-weight-medium);
        letter-spacing: normal;
        text-transform: none;
        overflow-wrap: anywhere;
    }

    .missing {
        /* grey and not red, it happened in discord and is not an error of the app */
        --mention-text: var(--color-text-muted);

        font-style: italic;
    }
</style>
