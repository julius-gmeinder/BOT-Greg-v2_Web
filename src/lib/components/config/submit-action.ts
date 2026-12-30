import type { SubmitFunction } from "$app/forms";
import { refreshAll } from "$app/navigation";
import { showToast } from "#lib/components/ui/toast.svelte.ts";

type SubmitActionOptions = {
    success: string;
    ondone?: () => void;
    onstart?: () => void;
    onend?: () => void;
    // runs right before the browser leaves for the login
    onredirect?: () => void;
};

// for {@attach enhance(submitAction({ ... }))}, so every form answers the same way
export function submitAction({ success, ondone, onstart, onend, onredirect }: SubmitActionOptions): SubmitFunction {
    return () => {
        onstart?.();

        return async ({ result }) => {
            try {
                if (result.type === "success") {
                    showToast({ type: "success", message: success });
                    await refreshAll();
                    ondone?.();
                } else if (result.type === "failure") {
                    showToast({ type: "error", message: readMessage(result.data?.message) });
                } else if (result.type === "redirect") {
                    // not goto: a full load, so nothing of the old session stays in the browser
                    onredirect?.();
                    window.location.href = result.location;
                } else {
                    showToast({ type: "error", message: readMessage(result.error.message) });
                }
            } finally {
                onend?.();
            }
        };
    };
}

function readMessage(message: unknown): string {
    return typeof message === "string" && message ? message : "Something went wrong, please try again";
}
