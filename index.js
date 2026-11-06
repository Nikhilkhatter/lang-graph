import {
    Annotation,
    StateGraph,
    START,
    END
} from "@langchain/langgraph";

// 1. Define the shared state
const ReviewState = Annotation.Root({
    code: Annotation(),
    analysis: Annotation(),
    generatedCode: Annotation(),
    testResult: Annotation()
});

// 2. Define Node 1: Analyze code
async function analyzeCode(state) {
    console.log("Analyzing code...", state);

    return {
        analysis: "This function adds two numbers."
    };
}

// 3. Define Node 2: Generate code
async function generateCode(state) {
    console.log("Generating code...", state);

    return {
        generatedCode: state.code
    };
}

// 4. Define Node 3: Run tests
async function runTests(state) {
    console.log("Running tests...", state);

    const passed = state.generatedCode.includes("return a + b");

    return {
        testResult: passed ? "passed" : "failed"
    };
}

// 5. Build the graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")
    .addEdge("runTests", END);

// 6. Compile the graph
const graph = workflow.compile();

// 7. Execute the graph
const result = await graph.invoke({
    code: "function add(a, b) { return a + b; }"
});

console.log("\nFinal State:");
console.log(result);