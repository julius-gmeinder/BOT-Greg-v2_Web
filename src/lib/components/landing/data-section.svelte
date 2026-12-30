<!-- where the data of Greg comes from -->
<script lang="ts">
    import LandingExamples from "#lib/components/landing/landing-examples.svelte";
    import LandingPart from "#lib/components/landing/landing-part.svelte";
    import LandingSection from "#lib/components/landing/landing-section.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import { liquipediaUrl, vrsUrl } from "#lib/utils/links.ts";

    const data = ["matches", "results", "events", "teams", "streams"];
    // only an example, the standings of 2026-12-07
    const ranking = ["MOUZ", "FURIA", "Vitality"];
</script>

<LandingSection id="data" title="Data">
    <LandingPart title="Liquipedia">
        {#snippet text()}
            All match data comes from <a href={liquipediaUrl} target="_blank" rel="external noreferrer">Liquipedia</a>
            and their API, big shoutout to them.<br />
            Its the only thing keeping Greg from being euthanized
        {/snippet}
        <LandingExamples label="Data from Liquipedia">
            {#each data as name (name)}
                <li><Badge>{name}</Badge></li>
            {/each}
        </LandingExamples>
    </LandingPart>
    <LandingPart title="VRS">
        {#snippet text()}
            The VRS ranks come straight from <a href={vrsUrl} target="_blank" rel="external noreferrer">Valve</a>,
            updated whenever they feel like it
        {/snippet}
        <LandingExamples label="Example of a ranking">
            {#each ranking as team, index (team)}
                <li><Badge>#{index + 1} {team}</Badge></li>
            {/each}
        </LandingExamples>
    </LandingPart>
</LandingSection>
