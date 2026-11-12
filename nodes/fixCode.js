export async function fixCode(state) {
    console.log("Fixing code...");

    const fixedCode =
        state.attempts === 2 && state.code?.includes("function add")
            ? "function add(a, b) { return a + b; }"
            : "function add(a, b) { return a * b; }";

    return {
        generatedCode: fixedCode,
        logs: [
            {
                node: "fixCode",
                attempt: state.attempts,
                message: "Code correction completed"
            }
        ]
    };
}
