<!-- what Greg can do besides the alerts, each with a small example -->
<script lang="ts">
    import RoleMention from "#lib/components/discord/role-mention.svelte";
    import LandingExamples from "#lib/components/landing/landing-examples.svelte";
    import LandingPart from "#lib/components/landing/landing-part.svelte";
    import LandingSection from "#lib/components/landing/landing-section.svelte";
    import Badge from "#lib/components/ui/badge.svelte";
    import Code from "#lib/components/ui/code.svelte";

    // the color Greg gives his roles
    const roleColor = 0xfbac18;
    const filter = ["Vitality", "S-Tier or higher", "Top 20", "HLTV covered"];
    const roles = ["🔴 Alerts", "⭕ Alerts: S-Tier", "⭕ Alerts: Vitality"];
    const commands = ["/matches", "/results", "/events"];
</script>

<LandingSection id="features" title="Features">
    <LandingPart title="Filters">
        {#snippet text()}Only get alerts for matches you actually care about{/snippet}
        <LandingExamples label="Example of a filter">
            {#each filter as property (property)}
                <li><Badge>{property}</Badge></li>
            {/each}
        </LandingExamples>
    </LandingPart>
    <LandingPart title="Roles">
        {#snippet text()}Everyone picks what they want to get pinged for, no more @everyone{/snippet}
        <LandingExamples label="Examples of roles">
            {#each roles as name (name)}
                <li><RoleMention {name} color={roleColor} /></li>
            {/each}
        </LandingExamples>
    </LandingPart>
    <LandingPart title="Schedule">
        {#snippet text()}Look up matches, results and events without ever leaving Discord{/snippet}
        <LandingExamples label="Commands">
            {#each commands as command (command)}
                <li><Code>{command}</Code></li>
            {/each}
        </LandingExamples>
    </LandingPart>
</LandingSection>
