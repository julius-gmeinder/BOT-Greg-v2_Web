export function validateRoleLink(form: FormData): { botRoleId: string; linkedRoleId: string } | string {
    const botRoleId = form.get("botRoleId");
    const linkedRoleId = form.get("linkedRoleId");

    if (!isRoleId(botRoleId) || !isRoleId(linkedRoleId)) {
        return "Please select both roles";
    }

    return { botRoleId, linkedRoleId };
}

function isRoleId(value: FormDataEntryValue | null): value is string {
    return typeof value === "string" && /^\d{1,22}$/.test(value);
}
