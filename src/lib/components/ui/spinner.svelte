<!-- only decoration, whatever is loading says so itself (aria-busy, a status text). Size with --spinner-size -->
<script lang="ts">
    import CircleNotch from "~icons/ph/circle-notch-bold";
</script>

<span class="spinner" aria-hidden="true"><CircleNotch /></span>

<style>
    .spinner {
        --spinner-duration: var(--duration-spin);

        display: inline-flex;
        flex-shrink: 0;
        animation: spin var(--spinner-duration) linear infinite;
    }

    .spinner :global(svg) {
        width: var(--spinner-size, var(--size-icon-m));
        height: var(--spinner-size, var(--size-icon-m));
    }

    @keyframes spin {
        to {
            rotate: 360deg;
        }
    }
</style>
