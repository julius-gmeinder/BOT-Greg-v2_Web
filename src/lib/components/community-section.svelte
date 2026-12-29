<script lang="ts">
    import Heart from "~icons/ph/heart-bold";
    import LandingPart from "#lib/components/landing-part.svelte";
    import LandingSection from "#lib/components/landing-section.svelte";
    import Button from "#lib/components/ui/button.svelte";
    import { communityUrl } from "#lib/utils/links.ts";
</script>

<LandingSection id="community" title="Community" side="right">
    <LandingPart title="Bugs? Ideas? Bored?">
        {#snippet text()}Feel free to join anytime, we are always happy to chat{/snippet}
        <Button variant="primary" icon={Heart} href={communityUrl} target="_blank" rel="external noreferrer">
            Join the Community Server
        </Button>
    </LandingPart>
</LandingSection>
