<script lang="ts">
    import { resolve } from "$app/paths";
    import { communityUrl, topggUrl } from "#lib/utils/links.ts";
</script>

<footer class="footer">
    <nav aria-label="Footer">
        <ul>
            <li><a href={resolve("/(marketing)/legal/terms")}>Terms of Service</a></li>
            <li><a href={resolve("/(marketing)/legal/privacy")}>Privacy Policy</a></li>
            <li><a href={communityUrl} rel="external noreferrer">Community server</a></li>
            <li><a href={topggUrl} rel="external noreferrer">top.gg</a></li>
        </ul>
    </nav>
</footer>

<style>
    .footer {
        width: 100%;
        max-width: var(--size-content);
        margin: var(--space-8) auto 0;
        padding: 0 var(--space-4) var(--space-6);
    }

    nav {
        padding-top: var(--space-4);
        border-top: var(--border-width) solid var(--color-border);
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
        color: var(--color-text-muted);
        font-size: var(--font-size-s);
    }

    a:hover {
        color: var(--color-text);
    }
</style>
