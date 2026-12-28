<!-- a role the way discord shows a mention. Every role name in the app goes through this -->
<script lang="ts">
    import Mention from "#lib/components/ui/mention.svelte";

    type Props = {
        name: string;
        // only for the roles of Greg, all others look like a channel. 0 = no color
        color?: number;
        // the role does not exist in discord anymore
        missing?: boolean;
    };

    let { name, color = 0, missing = false }: Props = $props();

    const hex = $derived(color ? `#${color.toString(16).padStart(6, "0")}` : undefined);
</script>

<Mention color={hex} {missing}>@{name}</Mention>
