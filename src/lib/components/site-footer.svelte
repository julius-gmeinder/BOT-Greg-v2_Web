<script lang="ts">
    import { resolve } from "$app/paths";
    import { communityUrl, liquipediaUrl, topggUrl } from "#lib/utils/links.ts";
</script>

<footer class="footer">
    <nav aria-label="Footer">
        <ul>
            <li><a href={resolve("/(marketing)/(legal)/terms")}>Terms of Service</a></li>
            <li><a href={resolve("/(marketing)/(legal)/privacy")}>Privacy Policy</a></li>
            <li><a href={communityUrl} target="_blank" rel="external noreferrer">Community server</a></li>
            <li><a href={topggUrl} target="_blank" rel="external noreferrer">top.gg</a></li>
        </ul>
    </nav>
    <p>Powered by <a href={liquipediaUrl} target="_blank" rel="external noreferrer">Liquipedia</a></p>
</footer>

<style>
    .footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        column-gap: var(--space-5);
        width: 100%;
        max-width: var(--size-content);
        margin: var(--space-8) auto 0;
        padding: 0 var(--space-4) var(--space-6);
    }

    ul {
        display: flex;
        flex-wrap: wrap;
        column-gap: var(--space-5);
        padding: 0;
        list-style: none;
    }

    a {
        display: inline-flex;
        align-items: center;
        min-height: var(--size-hit);
        font-size: var(--font-size-s);
    }

    p {
        margin-left: auto;
        color: var(--color-text-muted);
        font-size: var(--font-size-s);
    }
</style>
