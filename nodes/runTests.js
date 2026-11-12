export async function runTests(state) {
    console.log("Running tests...");

    const passed = state.generatedCode?.includes("return a + b") ?? false;
    const attempts = state.attempts + 1;

    return {
        testResult: passed ? "passed" : "failed",
        attempts,
        logs: [
            {
                node: "runTests",
                attempt: attempts,
                message: passed ? "Tests passed" : "Tests failed"
            }
        ]
    };
}
