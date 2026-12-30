<script lang="ts">
    import Heart from "~icons/ph/heart-bold";
    import { resolve } from "$app/paths";
    import Brand from "#lib/components/layout/brand.svelte";
    import { communityUrl, liquipediaUrl, repositoryUrls, topggUrl, twitterUrl } from "#lib/utils/links.ts";
</script>

<footer class="footer">
    <div class="inner">
        <div class="about">
            <Brand />
            <p class="credit">
                made with <Heart aria-hidden="true" /><span class="visually-hidden">love</span> by juL9e
            </p>
        </div>
        <nav aria-label="Footer">
            <ul>
                <li><a href={resolve("/(marketing)/(legal)/terms")}>terms of service</a></li>
                <li><a href={resolve("/(marketing)/(legal)/privacy")}>privacy policy</a></li>
                <li><a href={communityUrl} target="_blank" rel="external noreferrer">community server</a></li>
            </ul>
            <ul>
                <li><a href={topggUrl} target="_blank" rel="external noreferrer">top.gg</a></li>
                <li><a href={twitterUrl} target="_blank" rel="external noreferrer">twitter</a></li>
                <li><a href={liquipediaUrl} target="_blank" rel="external noreferrer">liquipedia</a></li>
            </ul>
            <ul>
                <li><a href={repositoryUrls.bot} target="_blank" rel="external noreferrer">bot code</a></li>
                <li><a href={repositoryUrls.api} target="_blank" rel="external noreferrer">api code</a></li>
                <li><a href={repositoryUrls.web} target="_blank" rel="external noreferrer">website code</a></li>
            </ul>
        </nav>
    </div>
</footer>

<style>
    .footer {
        --footer-bg: var(--color-surface);
        --footer-border: var(--color-border);
        /* the bottom of the island */
        --footer-radius: var(--radius-xl);
        /* moves both sides towards the middle */
        --footer-inset: 0px;
        --footer-credit-text: var(--color-text-muted);
        --footer-credit-size: var(--font-size-xs);

        margin-top: var(--space-8);
        border-top: var(--border-width) solid var(--footer-border);
        border-radius: 0 0 var(--footer-radius) var(--footer-radius);
        background: var(--footer-bg);
    }

    .inner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--space-5) var(--space-7);
        max-width: calc(var(--size-wide) + 2 * var(--space-4));
        margin: 0 auto;
        padding: var(--space-6) calc(var(--space-4) + var(--footer-inset));
    }

    .about {
        display: grid;
        align-self: center;
        justify-items: center;
        gap: var(--space-4);
    }

    .credit {
        color: var(--footer-credit-text);
        font-size: var(--footer-credit-size);
    }

    .credit :global(svg) {
        display: inline-block;
        width: 1em;
        height: 1em;
        vertical-align: -0.125em;
    }

    nav {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4) var(--space-7);
    }

    ul {
        padding: 0;
        list-style: none;
    }

    a {
        display: inline-flex;
        align-items: center;
        min-height: var(--size-hit);
        font-size: var(--font-size-s);
    }

    @media (min-width: 52rem) {
        .footer {
            --footer-inset: var(--space-7);
        }
    }
</style>
