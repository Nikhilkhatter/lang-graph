export async function runTests(state) {
    console.log("Running tests...", state);

    const passed = state.generatedCode.includes("return a + b");

    return {
        testResult: passed ? "passed" : "failed",
        attempts: state.attempts + 1
    };
}

