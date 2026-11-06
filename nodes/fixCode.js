export async function fixCode(state) {
    console.log("Fixing code...", state);

    return {
        generatedCode: "function add(a, b) { return a * b; }"
    };
}