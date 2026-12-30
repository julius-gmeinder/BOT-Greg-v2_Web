import type { DiffEntry } from "#lib/models/index.ts";

type DiffField = {
    label: string;
    value: string;
};

// only the changed values, matched by label
export function buildDiff(before: DiffField[], after: DiffField[]): DiffEntry[] {
    const oldValues = new Map(before.map(field => [field.label, field.value]));

    return after.flatMap(({ label, value }) => {
        const oldValue = oldValues.get(label);

        if (oldValue === undefined || oldValue === value) {
            return [];
        }

        return [{ label, before: oldValue, after: value }];
    });
}
