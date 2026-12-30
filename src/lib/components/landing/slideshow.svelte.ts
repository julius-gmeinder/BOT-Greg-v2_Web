export type Slideshow = ReturnType<typeof createSlideshow>;

// shared by everything that shows or controls the same slides. The timer is a css animation, its end calls next()
export function createSlideshow(count: number) {
    let current = $state(0);
    // the slide that is on its way out
    let previous = $state<number | null>(null);
    let backwards = $state(false);
    let playing = $state(false);

    function show(index: number, back: boolean) {
        if (index === current) {
            return;
        }

        previous = current;
        backwards = back;
        current = index;
    }

    return {
        get current() {
            return current;
        },
        get previous() {
            return previous;
        },
        get backwards() {
            return backwards;
        },
        get playing() {
            return playing;
        },
        play() {
            playing = true;
        },
        // somebody picked a slide, it stays
        pick(index: number) {
            playing = false;
            show(index, index < current);
        },
        // from the last to the first is forwards too
        next() {
            show((current + 1) % count, false);
        }
    };
}
