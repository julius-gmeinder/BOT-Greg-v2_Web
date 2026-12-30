import { redirect } from "@sveltejs/kit";
import { validateReturnTo } from "#lib/server/validators/return-to.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals, url }) => {
    const returnTo = validateReturnTo(url.searchParams.get("returnTo"));

    if (locals.session) {
        redirect(303, returnTo);
    }

    return { loginUrl: `/login/discord?returnTo=${encodeURIComponent(returnTo)}` };
};
