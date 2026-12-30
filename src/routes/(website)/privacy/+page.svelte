<script lang="ts">
    import LegalText from "#lib/components/layout/legal-text.svelte";
    import PageMeta from "#lib/components/layout/page-meta.svelte";
    import { communityUrl } from "#lib/utils/links.ts";
</script>

<PageMeta title="Privacy · BOT Greg" description="What BOT Greg and this website collect, store and share." />

<LegalText>
    <h1>Privacy Policy</h1>
    <i>Last Updated: 31.12.2026</i>

    <p>
        This Privacy Policy describes how BOT Greg ("the Bot") and this website collect, use, and share information when
        users interact with the Bot on Discord or configure it on the website.
    </p>

    <ol>
        <li>
            <h2>Information Collected</h2>
            <p>The Bot may collect and store the following information:</p>
            <ul>
                <li>The ID, name and member count of servers the Bot is on</li>
                <li>The configuration of a server: settings, filters, and the IDs of the channels and roles in use</li>
                <li>
                    Logs of used commands and of changes on this website: the name of the command or the kind of change,
                    the server, and the user ID and username of the user who did it
                </li>
                <li>Which alerts a server got: the match, the type of the alert and the time</li>
                <li>
                    A changelog of the configuration of a server: what was changed (the old and new values) and when,
                    with which command or on this website, and the user ID and username of the user who changed it
                </li>
                <li>
                    Technical logs of the Bot, its backend and this website, e. g. errors or the Bot joining and leaving
                    a server. They can contain the ID, name and member count of a server, and the IDs of its channels
                    and roles
                </li>
            </ul>
            <p>The Bot does not store the messages of a server.</p>
        </li>
        <li>
            <h2>How Information is Used</h2>
            <p>Collected information is used to:</p>
            <ul>
                <li>Provide and maintain the Bot's functionality</li>
                <li>Improve user experience</li>
                <li>Troubleshoot technical issues</li>
                <li>Find out who changed the configuration of a server</li>
                <li>Enforce terms of service</li>
                <li>Generate aggregated, non-personal statistics</li>
            </ul>
        </li>
        <li>
            <h2>Data Storage</h2>
            <p>
                User data is stored securely and is only retained as long as necessary to provide services. The stored
                configuration, alerts and changelog of a server are deleted when the Bot is removed from it. Logs in the
                database are deleted after 30 days, also those about a server the Bot was removed from. Users may
                request data deletion by contacting the developer.
            </p>
        </li>
        <li>
            <h2>Third-Party Sharing</h2>
            <p>User data will not be sold or shared with third parties except:</p>
            <ul>
                <li>When required by law</li>
                <li>With Discord as necessary for the operation of the Bot and the website</li>
                <li>With service providers that assist in Bot operation (hosting, analytics)</li>
                <li>With partners or sponsors that support the Bots development financially</li>
            </ul>
            <p>The number of servers the Bot is on is published on top.gg. This does not include any user data.</p>
        </li>
        <li>
            <h2>User Rights</h2>
            <p>Users may:</p>
            <ul>
                <li>Request access to their stored data</li>
                <li>Request correction of inaccurate data</li>
                <li>Request deletion of their data (may limit Bot functionality)</li>
            </ul>
            <p>
                For any of these,
                <a href={communityUrl} target="_blank" rel="external noreferrer">join the Bots community server</a> and contact
                the developer.
            </p>
        </li>
        <li>
            <h2>Website Login</h2>
            <p>
                Logging in to this website with Discord is only needed to configure the Bot. When you log in, the
                website reads from Discord:
            </p>
            <ul>
                <li>Your user ID, username, name and avatar</li>
                <li>The list of servers you are on, including your permissions on them</li>
            </ul>
            <p>The website stores this in cookies in your browser:</p>
            <ul>
                <li>
                    A session cookie with your user ID, username, name, avatar and Discord access token, and the time it
                    expires. It is encrypted and lasts at most 7 days
                </li>
                <li>A login cookie that only exists to complete the login. It lasts at most 10 minutes</li>
                <li>A theme cookie, only if you pick the light or dark theme. It lasts one year</li>
            </ul>
            <p>
                Your server list is not saved. It is only kept in the memory of the web server and reused for about a
                minute. The IDs of the servers you are an admin of are sent to the Bot's backend to find out which of
                them the Bot is on, they are not saved there.
            </p>
            <p>
                When you change the configuration of a server, your user ID and username are sent to the backend and
                saved in the changelog of that server.
            </p>
            <p>
                Avatars and server icons are loaded directly from Discord, so Discord receives your IP address when they
                are shown.
            </p>
            <p>
                Logging out deletes the session cookie and asks Discord to revoke the access token. The website does not
                use tracking cookies.
            </p>
        </li>
        <li>
            <h2>Changes to This Policy</h2>
            <p>
                The developer reserves the right to modify this policy. Users will be notified of significant changes
                via the Bot's support server or Discord announcement.
            </p>
        </li>
    </ol>
</LegalText>
