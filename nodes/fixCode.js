export async function fixCode(state) {
    console.log("Fixing code...");

    return {
        generatedCode: "function add(a, b) { return a * b; }"
    };
}