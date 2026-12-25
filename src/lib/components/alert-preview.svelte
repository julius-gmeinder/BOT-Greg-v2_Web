<!--
    An example of a match alert, built after BuildAlertContainer of the bot (mention, teams, live time,
    streams, event, format, links). Teams, event and streams are made up.
    Can be replaced by a real screenshot.
-->
<script lang="ts">
    import icon from "#lib/assets/icon.svg";
</script>

<figure class="preview">
    <div class="message">
        <span class="avatar"><img src={icon} alt="" width="20" height="26" /></span>
        <div class="body">
            <p class="author"><strong>Greg</strong> <span class="tag">APP</span></p>
            <div class="container">
                <p><span class="mention">@⭕ Alerts: HLTV covered</span></p>
                <div>
                    <p class="teams">Sunday Smokes <span class="versus">vs</span> Eco Pensioners</p>
                    <p><span aria-hidden="true">🔴</span> Live <strong class="time">in 5 minutes</strong></p>
                </div>
                <ul class="streams">
                    <li><span class="platform">Twitch</span> <span class="link">example_cs</span></li>
                    <li><span class="platform">YouTube</span> <span class="link">Example CS</span></li>
                </ul>
                <div>
                    <p>Example Cup 2026</p>
                    <p class="small">A-Tier · Playoffs · Bo3 (Online)</p>
                </div>
                <div>
                    <p class="links">
                        <span class="link">HLTV</span> · <span class="link">Liquipedia</span>
                    </p>
                    <p class="small">Today at 18:55 · Powered by Liquipedia</p>
                </div>
            </div>
        </div>
    </div>
    <figcaption>Example match alert. Made up teams, real layout.</figcaption>
</figure>

<style>
    .preview {
        min-width: 0;
    }

    .message {
        display: flex;
        gap: var(--space-3);
        padding: var(--space-4);
        border: var(--border-width) solid var(--color-border);
        border-radius: var(--radius-l);
        background: var(--color-surface);
    }

    /* the mask is black, it needs a light background in both themes */
    .avatar {
        display: grid;
        flex-shrink: 0;
        place-items: center;
        width: var(--size-control-m);
        height: var(--size-control-m);
        border-radius: var(--radius-round);
        background: var(--color-accent);
    }

    .avatar img {
        width: var(--size-icon-l);
        height: auto;
    }

    .body {
        display: grid;
        flex: 1;
        gap: var(--space-2);
        min-width: 0;
    }

    .tag {
        padding: 0 var(--space-1);
        border-radius: var(--radius-s);
        background: var(--color-surface-active);
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
    }

    .container {
        display: grid;
        gap: var(--space-3);
        padding: var(--space-3) var(--space-4);
        border: var(--border-width) solid var(--color-border);
        border-left: var(--space-1) solid var(--color-accent);
        border-radius: var(--radius-l);
        background: var(--color-surface-subtle);
        overflow-wrap: anywhere;
    }

    .mention {
        padding: 0 var(--space-1);
        border-radius: var(--radius-s);
        background: var(--color-accent-soft);
        font-weight: var(--font-weight-medium);
    }

    .teams {
        font-size: var(--font-size-l);
        font-weight: var(--font-weight-bold);
        line-height: var(--line-height-tight);
    }

    .versus {
        color: var(--color-text-muted);
        font-weight: var(--font-weight-regular);
    }

    .time {
        padding: 0 var(--space-1);
        border-radius: var(--radius-s);
        background: var(--color-surface-active);
    }

    .streams {
        padding: 0;
        list-style: none;
    }

    .platform,
    .small,
    figcaption {
        color: var(--color-text-muted);
        font-size: var(--font-size-s);
    }

    .platform {
        display: inline-block;
        min-width: var(--space-8);
    }

    /* looks like a link in discord, but goes nowhere here */
    .link {
        color: var(--color-link);
        font-weight: var(--font-weight-medium);
        text-decoration: underline;
        text-decoration-color: var(--color-accent);
        text-underline-offset: 0.2em;
    }

    .links {
        margin-bottom: var(--space-2);
    }

    figcaption {
        margin-top: var(--space-2);
    }
</style>
