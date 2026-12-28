// people type "#cs2 matches", the channel is called "cs2-matches"
function simplify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[\s_-]+/g, " ")
        .trim();
}

// for channels and roles
export function matchesName(name: string, query: string): boolean {
    const wanted = simplify(query);

    return simplify(name).includes(wanted) || simplify(name).includes(simplify(wanted.replace(/^[#@]/, "")));
}
