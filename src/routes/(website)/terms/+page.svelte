<script lang="ts">
    import { resolve } from "$app/paths";
    import LegalText from "#lib/components/layout/legal-text.svelte";
    import PageMeta from "#lib/components/layout/page-meta.svelte";
    import { communityUrl, repositoryUrls } from "#lib/utils/links.ts";
</script>

<PageMeta title="Terms · BOT Greg" description="The terms for using BOT Greg, the CS2 match alert bot." />

<LegalText>
    <h1>Terms of Service</h1>
    <i>Last Updated: 30.12.2026</i>

    <p>By using BOT Greg ("the Bot") or this website, users agree to these Terms of Service.</p>

    <ol>
        <li>
            <h2>Bot Usage</h2>
            <p>
                The Bot and the website are provided "as is" without warranties of any kind. The developer is not
                responsible for:
            </p>
            <ul>
                <li>Any disruptions in service</li>
                <li>Data loss</li>
                <li>Consequences arising from the use of the Bot or the website</li>
            </ul>
        </li>
        <li>
            <h2>Prohibited Uses</h2>
            <p>Users may not:</p>
            <ul>
                <li>Use the Bot or the website for illegal activities</li>
                <li>Spam commands or abuse API limits</li>
                <li>Attempt to access or change the configuration of servers they are not an admin of</li>
                <li>Use the Bot to harass others or distribute harmful content</li>
                <li>Use the Bot in violation of Discord's Terms of Service</li>
            </ul>
            <p>
                Used commands and changes to the configuration of a server are logged together with the user, also to
                find misuse. The <a href={resolve("/(website)/privacy")}>Privacy Policy</a> describes what is stored and for
                how long.
            </p>
            <p>
                The code of the <a href={repositoryUrls.bot} target="_blank" rel="external noreferrer">Bot</a>, its
                <a href={repositoryUrls.api} target="_blank" rel="external noreferrer">API</a> and this
                <a href={repositoryUrls.web} target="_blank" rel="external noreferrer">website</a> is open source. Using and
                modifying it is allowed under the terms of its license, the GNU AGPL v3.
            </p>
        </li>
        <li>
            <h2>Limitation of Liability</h2>
            <p>
                The developer shall not be liable for any indirect, incidental, or consequential damages resulting from
                the use of the Bot or the website.
            </p>
        </li>
        <li>
            <h2>Changes to Service</h2>
            <p>The developer reserves the right to:</p>
            <ul>
                <li>Modify or discontinue the Bot or the website at any time</li>
                <li>Restrict access to users who violate these terms</li>
                <li>Update these terms with notice to users</li>
            </ul>
        </li>
        <li>
            <h2>Age Requirements</h2>
            <p>
                Users must be at least 13 years old to use the Bot and the website, in compliance with Discord's Terms
                of Service.
            </p>
        </li>
        <li>
            <h2>Governing Law</h2>
            <p>These terms shall be governed by the laws of Austria.</p>
        </li>
        <li>
            <h2>Contact Information</h2>
            <p>
                For questions about these policies
                <a href={communityUrl} target="_blank" rel="external noreferrer">join the Bots community server</a>
            </p>
        </li>
    </ol>
</LegalText>
