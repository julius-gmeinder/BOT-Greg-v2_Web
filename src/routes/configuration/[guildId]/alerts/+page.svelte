<script lang="ts">
    import ChannelMention from "#lib/components/discord/channel-mention.svelte";
    import ChannelSetting from "#lib/components/config/channel-setting.svelte";
    import NextMatch from "#lib/components/config/next-match.svelte";
    import PageHeader from "#lib/components/layout/page-header.svelte";
    import SaveBar from "#lib/components/config/save-bar.svelte";
    import { buildDiff } from "#lib/utils/diff.ts";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // start from the saved values and follow them after saving or switching the server
    let matchOn = $derived(data.matchChannelId !== null);
    let matchChannel = $derived(data.matchChannelId ?? "");
    let resultOn = $derived(data.resultChannelId !== null);
    let resultChannel = $derived(data.resultChannelId ?? "");

    // compares the ids, two channels can have the same name
    function toFields(match: string | null, result: string | null) {
        return [
            { label: "Match alerts", value: match ?? "off" },
            { label: "Result alerts", value: result ?? "off" },
        ];
    }

    const diff = $derived(
        buildDiff(
            toFields(data.matchChannelId, data.resultChannelId),
            toFields(matchOn ? matchChannel : null, resultOn ? resultChannel : null),
        ),
    );

    const incomplete = $derived((matchOn && !matchChannel) || (resultOn && !resultChannel));

    function reset() {
        matchOn = data.matchChannelId !== null;
        matchChannel = data.matchChannelId ?? "";
        resultOn = data.resultChannelId !== null;
        resultChannel = data.resultChannelId ?? "";
    }
</script>

<div class="alerts">
    <PageHeader title="Alerts" />

    <ChannelSetting
        title="Match alerts"
        description="A message when a match is about to start"
        channels={data.channels}
        savedChannelId={data.matchChannelId}
        bind:enabled={matchOn}
        bind:channelId={matchChannel}
    >
        <!-- about the saved alerts, not about unsaved changes -->
        {#if data.matchState === "on"}
            <NextMatch preview={data.preview} alert="match" />
        {/if}
    </ChannelSetting>
    <ChannelSetting
        title="Result alerts"
        description="A message when a match is over"
        channels={data.channels}
        savedChannelId={data.resultChannelId}
        bind:enabled={resultOn}
        bind:channelId={resultChannel}
    >
        <!-- about the saved alerts, not about unsaved changes -->
        {#if data.resultState === "on"}
            <NextMatch preview={data.preview} alert="result" />
        {/if}
    </ChannelSetting>
    <SaveBar
        {diff}
        action="?/save"
        fields={{
            matchChannelId: matchOn ? matchChannel : "",
            resultChannelId: resultOn ? resultChannel : "",
        }}
        onreset={reset}
        blocked={incomplete ? "Pick a channel before saving" : undefined}
    >
        {#snippet value(channelId: string)}
            {#if channelId === "off"}
                off
            {:else}
                <ChannelMention name={data.channels.find((entry) => entry.id === channelId)?.name ?? null} />
            {/if}
        {/snippet}
    </SaveBar>
</div>

<style>
    .alerts {
        --alerts-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--alerts-gap);
    }
</style>
