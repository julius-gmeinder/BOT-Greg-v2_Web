<script lang="ts">
    import ChannelSetting from "#lib/components/channel-setting.svelte";
    import PageHeader from "#lib/components/page-header.svelte";
    import SaveBar from "#lib/components/save-bar.svelte";
    import { buildDiff } from "#lib/utils/diff.ts";
    import type { PageProps } from "./$types";

    let { data }: PageProps = $props();

    // start from the saved values and follow them after saving or switching the server
    let matchOn = $derived(data.matchChannelId !== null);
    let matchChannel = $derived(data.matchChannelId ?? "");
    let resultOn = $derived(data.resultChannelId !== null);
    let resultChannel = $derived(data.resultChannelId ?? "");

    function describe(enabled: boolean, channelId: string): string {
        if (!enabled) return "off";
        if (!channelId) return "no channel yet";

        const channel = data.channels.find((entry) => entry.id === channelId);

        return channel ? `#${channel.name}` : "Missing channel";
    }

    function toFields(match: string, result: string) {
        return [
            { label: "Match alerts", value: match },
            { label: "Result alerts", value: result },
        ];
    }

    const diff = $derived(
        buildDiff(
            toFields(
                describe(data.matchChannelId !== null, data.matchChannelId ?? ""),
                describe(data.resultChannelId !== null, data.resultChannelId ?? ""),
            ),
            toFields(describe(matchOn, matchChannel), describe(resultOn, resultChannel)),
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
    <PageHeader title="Alerts" description="Choose where Greg posts his alerts." />

    <ChannelSetting
        title="Match alerts"
        description="A message when a match is about to start"
        channels={data.channels}
        savedChannelId={data.matchChannelId}
        bind:enabled={matchOn}
        bind:channelId={matchChannel}
    />
    <ChannelSetting
        title="Result alerts"
        description="A message when a match is over"
        channels={data.channels}
        savedChannelId={data.resultChannelId}
        bind:enabled={resultOn}
        bind:channelId={resultChannel}
    />
    <SaveBar
        {diff}
        action="?/save"
        fields={{
            matchChannelId: matchOn ? matchChannel : "",
            resultChannelId: resultOn ? resultChannel : "",
        }}
        onreset={reset}
        blocked={incomplete ? "Pick a channel before saving" : undefined}
    />
</div>

<style>
    .alerts {
        --alerts-gap: var(--space-4);

        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--alerts-gap);
    }
</style>
