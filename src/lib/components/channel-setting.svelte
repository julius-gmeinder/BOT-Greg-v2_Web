<script lang="ts">
    import ChannelMention from "#lib/components/channel-mention.svelte";
    import Card from "#lib/components/ui/card.svelte";
    import Notice from "#lib/components/ui/notice.svelte";
    import Select from "#lib/components/ui/select.svelte";
    import Switch from "#lib/components/ui/switch.svelte";
    import type { Channel } from "#lib/models/index.ts";

    type Props = {
        title: string;
        description: string;
        channels: Channel[];
        savedChannelId: string | null;
        enabled: boolean;
        // "" = nothing selected
        channelId: string;
    };

    let {
        title,
        description,
        channels,
        savedChannelId,
        enabled = $bindable(),
        channelId = $bindable(),
    }: Props = $props();

    const cantSend = "Greg cant send messages here";

    const channel = $derived(channels.find((entry) => entry.id === channelId));
    const missing = $derived(channelId !== "" && !channel);

    const options = $derived.by(() => {
        const list = channels.map((entry) => ({
            value: entry.id,
            label: entry.name,
            hint: entry.canSend ? undefined : cantSend,
        }));

        // a deleted channel stays in the list, otherwise the select would look empty
        if (savedChannelId !== null && !channels.some((entry) => entry.id === savedChannelId)) {
            list.unshift({ value: savedChannelId, label: "Deleted channel", hint: "Deleted in Discord" });
        }

        return list;
    });
</script>

<Card>
    <div class="channel-setting">
        <Switch label={title} {description} bind:checked={enabled} />
        {#if enabled}
            <Select
                label="Channel for {title.toLowerCase()}"
                placeholder="Pick a channel"
                {options}
                searchable
                bind:value={channelId}
                error={channelId === "" ? "Pick a channel, or switch these alerts off" : undefined}
            >
                {#snippet text(option: { value: string })}
                    <ChannelMention name={channels.find((entry) => entry.id === option.value)?.name ?? null} />
                {/snippet}
            </Select>
            {#if missing}
                <Notice variant="warning">This channel doesnt exist anymore. Pick another one.</Notice>
            {:else if channel && !channel.canSend}
                <Notice variant="warning">
                    Greg cant send messages in <ChannelMention name={channel.name} />. Give him access to the channel in
                    Discord, or pick another one.
                </Notice>
            {/if}
        {/if}
    </div>
</Card>

<style>
    .channel-setting {
        --channel-setting-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--channel-setting-gap);
        min-width: 0;
        overflow-wrap: anywhere;
    }
</style>
