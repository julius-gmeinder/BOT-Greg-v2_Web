<!-- a channel the way discord shows a mention. Every channel name in the app goes through this -->
<script lang="ts">
    import Mention from "#lib/components/ui/mention.svelte";

    // null = the channel does not exist in discord anymore
    type Props = { name: string | null };

    let { name }: Props = $props();
</script>

<Mention missing={name === null}>
    <span class="hash">#</span>{name ?? "deleted channel"}
</Mention>

<style>
    .hash {
        margin-inline-end: 0.15em;
    }
</style>
