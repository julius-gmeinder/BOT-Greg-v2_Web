<!--
    An example of a match alert, built after BuildAlertContainer of the bot (mentions, teams, live time,
    streams, event, format, links). Has the colors of discord and not the ones of the website.
-->
<script lang="ts">
    import Check from "@lucide/svelte/icons/check";
    import live from "#lib/assets/live.gif";
    import logo from "#lib/assets/logo.svg";
    import kick from "#lib/assets/streams/kick.png";
    import twitch from "#lib/assets/streams/twitch.png";
    import youtube from "#lib/assets/streams/youtube.png";
    import versus from "#lib/assets/versus.png";
    import RoleMention from "#lib/components/role-mention.svelte";

    // the color Greg gives his roles
    const roleColor = 0xfbac18;
    const roles = ["🔴 Alerts", "⭕ Alerts: S-Tier"];
    const streams = [
        { platform: "Twitch", icon: twitch },
        { platform: "YouTube", icon: youtube },
        { platform: "Kick", icon: kick },
    ];
</script>

<figure class="preview" aria-label="Example of a match alert in Discord">
    <img class="avatar" src={logo} alt="" width="40" height="40" />
    <div class="body">
        <p class="author">
            <span class="name">BOT Greg</span>
            <span class="tag"><Check aria-hidden="true" />APP</span>
            <span class="sent">13/12/2026 11:25</span>
        </p>
        <div class="container">
            <div>
                <p class="roles">
                    {#each roles as name (name)}
                        <RoleMention {name} color={roleColor} />
                    {/each}
                </p>
                <p class="teams">
                    FURIA <img class="emoji" src={versus} alt="vs" width="20" height="20" /> Natus Vincere
                </p>
                <p>
                    <img class="emoji" src={live} alt="" width="20" height="20" /> Live
                    <strong class="time">in 5 minutes</strong>
                </p>
            </div>
            <ul class="streams">
                {#each streams as { platform, icon } (platform)}
                    <li>
                        <img class="emoji" src={icon} alt={platform} width="20" height="20" />
                        <span class="link">PGL</span>
                    </li>
                {/each}
            </ul>
            <div>
                <p>PGL Major Singapore 2026</p>
                <p class="small">Major · Results · Bo5 (Offline)</p>
            </div>
            <p><strong class="link">HLTV</strong> · <strong class="link">Liquipedia</strong></p>
            <p class="small"><span class="time">13 December 2026 11:25</span> · Powered by Liquipedia</p>
        </div>
    </div>
</figure>

<style>
    .preview {
        /* taken from discord, light and dark theme */
        --alert-preview-bg: light-dark(#ffffff, #242429);
        --alert-preview-border: light-dark(#dcdce0, #323237);
        --alert-preview-text: light-dark(#2f3035, #efeff1);
        --alert-preview-text-muted: light-dark(#5c5d67, #abacb2);
        --alert-preview-time-bg: light-dark(#e9e9ec, #36363c);
        --alert-preview-link: light-dark(#0067d6, #4d96ee);
        --alert-preview-tag-bg: #5865f2;
        --alert-preview-tag-text: #ffffff;
        /* amber is not readable on white */
        --alert-preview-name: light-dark(var(--amber-800), var(--amber-500));
        --alert-preview-accent: var(--amber-500);
        --alert-preview-avatar-size: 2.5rem;
        --alert-preview-emoji-size: 1.375em;
        --alert-preview-chip-padding: 0.125rem;
        --alert-preview-check-width: 4;
        --alert-preview-line-height: 1.375;

        display: flex;
        gap: var(--space-4);
        min-width: 0;
        color: var(--alert-preview-text);
        line-height: var(--alert-preview-line-height);
    }

    .avatar {
        flex-shrink: 0;
        width: var(--alert-preview-avatar-size);
        height: var(--alert-preview-avatar-size);
        border-radius: var(--radius-round);
    }

    .body {
        display: grid;
        flex: 1;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--space-1);
        min-width: 0;
    }

    .author {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        column-gap: var(--space-1);
    }

    .name {
        color: var(--alert-preview-name);
        font-weight: var(--font-weight-medium);
    }

    .tag {
        display: inline-flex;
        align-items: center;
        gap: var(--alert-preview-chip-padding);
        padding: 0 var(--space-1);
        border-radius: var(--radius-s);
        background: var(--alert-preview-tag-bg);
        color: var(--alert-preview-tag-text);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-semibold);
    }

    .tag :global(svg) {
        width: var(--font-size-xs);
        height: var(--font-size-xs);
        stroke-width: var(--alert-preview-check-width);
    }

    .sent {
        margin-left: var(--space-1);
        color: var(--alert-preview-text-muted);
        font-size: var(--font-size-xs);
    }

    .container {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        /* the blocks are separated by an empty line */
        gap: 1lh;
        padding: var(--space-4);
        border: var(--border-width) solid var(--alert-preview-border);
        border-left: var(--space-1) solid var(--alert-preview-accent);
        border-radius: var(--radius-l);
        background: var(--alert-preview-bg);
        overflow-wrap: anywhere;
    }

    .roles {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-1);
    }

    .teams {
        margin: var(--space-3) 0 var(--space-2);
        font-size: var(--font-size-l);
        font-weight: var(--font-weight-bold);
    }

    .emoji {
        display: inline-block;
        width: var(--alert-preview-emoji-size);
        height: var(--alert-preview-emoji-size);
        object-fit: contain;
        vertical-align: bottom;
    }

    .time {
        padding: 0 var(--alert-preview-chip-padding);
        border-radius: var(--radius-s);
        background: var(--alert-preview-time-bg);
    }

    .streams {
        padding: 0;
        list-style: none;
    }

    .small {
        color: var(--alert-preview-text-muted);
        font-size: var(--font-size-s);
    }

    /* looks like a link in discord, but goes nowhere here */
    .link {
        color: var(--alert-preview-link);
    }
</style>
