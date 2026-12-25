<a class="skip-link" href="#main">Skip to content</a>

<style>
    .skip-link {
        --skip-link-bg: var(--color-surface);
        --skip-link-border: var(--color-border-control);
        --skip-link-offset: var(--space-2);

        position: absolute;
        top: var(--skip-link-offset);
        left: var(--skip-link-offset);
        z-index: var(--layer-toast);
        padding: var(--space-2) var(--space-3);
        border: var(--border-width) solid var(--skip-link-border);
        border-radius: var(--radius-m);
        background: var(--skip-link-bg);
        translate: 0 calc(-100% - var(--skip-link-offset) * 2);
    }

    .skip-link:focus {
        translate: 0;
    }
</style>
