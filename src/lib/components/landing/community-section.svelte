<script lang="ts">
    import Heart from "~icons/ph/heart-bold";
    import LandingPart from "#lib/components/landing/landing-part.svelte";
    import LandingSection from "#lib/components/landing/landing-section.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import { communityUrl, topggUrl } from "#lib/utils/links.ts";
</script>

<LandingSection id="community" title="Community" side="right">
    <LandingPart title="Bugs? Ideas? Bored?">
        {#snippet text()}Feel free to join anytime, we are always happy to chat{/snippet}
        <Button variant="primary" icon={Heart} href={communityUrl} target="_blank" rel="external noreferrer">
            Join the Community Server
        </Button>
    </LandingPart>
    <LandingPart title="Happy with Greg?">
        {#snippet text()}
            Show him his hard, manual, unpaid labor doesn't go unnoticed.<br />
            A vote or even a review on <a href={topggUrl} target="_blank" rel="external noreferrer">top.gg</a> goes a long
            way
        {/snippet}
    </LandingPart>
</LandingSection>
