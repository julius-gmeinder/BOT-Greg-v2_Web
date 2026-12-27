<!-- commands and other literal text, looks like inline code in markdown -->
<script lang="ts">
    import type { Snippet } from "svelte";

    type Props = {
        children: Snippet;
    };

    let { children }: Props = $props();
</script>

<code class="code">{@render children()}</code>

<style>
    .code {
        --code-bg: var(--color-surface-active);
        --code-text: var(--color-text);
        --code-radius: var(--radius-s);
        --code-padding: 0.125em 0.375em;
        /* relative, so it fits into any text. The mono font looks bigger than the normal one */
        --code-size: 0.875em;

        padding: var(--code-padding);
        border-radius: var(--code-radius);
        background: var(--code-bg);
        /* every line of a long command gets its own box */
        box-decoration-break: clone;
        color: var(--code-text);
        font-family: var(--font-mono);
        /* also upright inside of a heading */
        font-style: normal;
        font-weight: var(--font-weight-regular);
        font-size: var(--code-size);
        font-variant-ligatures: none;
        text-transform: none;
    }
</style>
