<!-- a role the way discord shows a mention. Every role name in the app goes through this -->
<script lang="ts">
    type Props = {
        name: string;
        // only for the roles of Greg, all others stay neutral. 0 = no color
        color?: number;
        // the role does not exist in discord anymore
        missing?: boolean;
    };

    let { name, color = 0, missing = false }: Props = $props();

    const hex = $derived(color && !missing ? `#${color.toString(16).padStart(6, "0")}` : undefined);
</script>

<span class={["role-mention", { missing }]} style:--role-mention-color={hex}>@{name}</span>

<style>
    .role-mention {
        /* like discord: the text has the color of the role, the box is a tint of it */
        --role-mention-text: var(--role-mention-color, var(--color-text-muted));
        --role-mention-tint: 18%;
        --role-mention-bg: color-mix(in srgb, var(--role-mention-text) var(--role-mention-tint), transparent);
        --role-mention-padding: 0.0625rem var(--space-1);
        --role-mention-radius: var(--radius-s);

        padding: var(--role-mention-padding);
        border-radius: var(--role-mention-radius);
        background: var(--role-mention-bg);
        /* every line of a long name gets its own box */
        box-decoration-break: clone;
        color: var(--role-mention-text);
        /* also upright inside of a heading */
        font-family: var(--font-sans);
        font-style: normal;
        font-weight: var(--font-weight-medium);
        letter-spacing: normal;
        text-transform: none;
        overflow-wrap: anywhere;
    }

    .missing {
        --role-mention-bg: var(--color-danger-bg);
        --role-mention-text: var(--color-danger-text);
    }
</style>
