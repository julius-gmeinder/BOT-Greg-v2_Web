type Toast = {
    id: number;
    type: "success" | "error";
    message: string;
};

export const toasts = $state<Toast[]>([]);

// errors stay longer, they need to be read
const durations = { success: 4000, error: 8000 };
const timers: Partial<Record<number, ReturnType<typeof setTimeout>>> = {};
let nextId = 0;

export function showToast({ type, message }: Omit<Toast, "id">): void {
    // the list is shared by all requests on the server, so nothing gets added there
    if (typeof window === "undefined") {
        return;
    }

    const id = nextId++;
    toasts.push({ id, type, message });
    startToastTimer(id, type);
}

export function startToastTimer(id: number, type: Toast["type"]): void {
    stopToastTimer(id);
    timers[id] = setTimeout(() => dismissToast(id), durations[type]);
}

export function stopToastTimer(id: number): void {
    clearTimeout(timers[id]);
}

export function dismissToast(id: number): void {
    stopToastTimer(id);
    const index = toasts.findIndex(toast => toast.id === id);

    if (index !== -1) {
        toasts.splice(index, 1);
    }
}
