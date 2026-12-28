<script lang="ts">
    import PageMeta from "#lib/components/page-meta.svelte";
</script>

<PageMeta title="Privacy Policy · Greg" description="What BOT Greg and this website collect, store and share." />

<h1>Privacy Policy</h1>
<i>Last Updated: 08.06.2025</i>

<p>
    This Privacy Policy describes how BOT Greg ("the Bot") collects, uses, and shares information when users interact
    with it on Discord.
</p>

<ol>
    <li>
        <h2>Information Collected</h2>
        <p>The Bot may collect and store the following information:</p>
        <ul>
            <li>Discord user IDs</li>
            <li>Server IDs and channel IDs where the Bot is used</li>
            <li>Usernames and discriminators</li>
            <li>Content of commands/messages specifically directed to the Bot</li>
            <li>Usage data (command frequency, etc.)</li>
        </ul>
    </li>
    <li>
        <h2>How Information is Used</h2>
        <p>Collected information is used to:</p>
        <ul>
            <li>Provide and maintain the Bot's functionality</li>
            <li>Improve user experience</li>
            <li>Troubleshoot technical issues</li>
            <li>Enforce terms of service</li>
            <li>Generate aggregated, non-personal statistics</li>
        </ul>
    </li>
    <li>
        <h2>Data Storage</h2>
        <p>
            User data is stored securely and is only retained as long as necessary to provide services. Users may
            request data deletion by contacting the developer.
        </p>
    </li>
    <li>
        <h2>Third-Party Sharing</h2>
        <p>User data will not be sold or shared with third parties except:</p>
        <ul>
            <li>When required by law</li>
            <li>With Discord as necessary for Bot operation</li>
            <li>With service providers that assist in Bot operation (hosting, analytics)</li>
            <li>With partners or sponsors that support the Bots development financially</li>
        </ul>
    </li>
    <li>
        <h2>User Rights</h2>
        <p>Users may:</p>
        <ul>
            <li>Request access to their stored data</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of their data (may limit Bot functionality)</li>
        </ul>
    </li>
    <!--
        draft, not approved by julius yet
        On approval the "Last Updated" date above has to be changed.
    -->
    <li>
        <h2>Website Login</h2>
        <p>
            Logging in to this website with Discord is only needed to configure the Bot. When you log in, the website
            reads from Discord:
        </p>
        <ul>
            <li>Your user ID, name and avatar</li>
            <li>The list of servers you are on, including your permissions on them</li>
        </ul>
        <p>The website stores this in cookies in your browser:</p>
        <ul>
            <li>
                A session cookie with your user ID, name, avatar and Discord access token, and the time it expires. It
                is encrypted and lasts at most 7 days
            </li>
            <li>A login cookie that only exists to complete the login. It lasts at most 10 minutes</li>
            <li>A theme cookie, only if you pick the light or dark theme. It lasts one year</li>
        </ul>
        <p>
            Your server list is not saved. It is only kept in the memory of the web server and reused for about a
            minute. The IDs of the servers you are an admin of are sent to the Bot's backend to find out which of them
            the Bot is on.
        </p>
        <p>
            Logging out deletes the session cookie and asks Discord to revoke the access token. The website does not use
            tracking cookies.
        </p>
    </li>
    <li>
        <h2>Changes to This Policy</h2>
        <p>
            The developer reserves the right to modify this policy. Users will be notified of significant changes via
            the Bot's support server or Discord announcement.
        </p>
    </li>
</ol>
