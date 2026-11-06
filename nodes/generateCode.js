export async function generateCode(state) {
    console.log("Generating code...", state);

    return {
        generatedCode: "function add(a, b) { return a - b; }"
    };
}

