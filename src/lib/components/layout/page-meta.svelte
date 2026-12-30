<script lang="ts">
    import { page } from "$app/state";

    type Props = {
        title: string;
        description: string;
    };

    let { title, description }: Props = $props();

    // previews of shared links need an absolute url
    const image = $derived(new URL("/og.png", page.url.origin).href);
    const url = $derived(new URL(page.url.pathname, page.url.origin).href);
</script>

<svelte:head>
    <title>{title}</title>
    <meta name="description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="BOT Greg" />
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:url" content={url} />
    <meta property="og:image" content={image} />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta name="twitter:card" content="summary_large_image" />
</svelte:head>
