import {
    Annotation,
    StateGraph,
    START,
    END
} from "@langchain/langgraph";
import {
    analyzeCode,
    fixCode,
    generateCode,
    runTests
} from "./nodes/index.js";
import { decideNextStep } from "./routers/decideNextStep.js";

// 1. Define the shared state
const ReviewState = Annotation.Root({
    code: Annotation(),
    analysis: Annotation(),
    generatedCode: Annotation(),
    testResult: Annotation(),
    attempts: Annotation({
        default: () => 0
    }),
    logs: Annotation({
        reducer: (existing, update) => [
            ...existing,
            ...(update == null ? [] : Array.isArray(update) ? update : [update])
        ],
        default: () => []
    })
});

// 2. Build the graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)
    .addNode("fixCode", fixCode)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")
    .addConditionalEdges(
        "runTests",
        decideNextStep,
        {
            success: END,
            failure: END,
            fix: "fixCode"
        }
    )
    .addEdge("fixCode", "runTests");

// 3. Compile the graph
const graph = workflow.compile();

// 4. Execute the graph
console.log("=== Case 1: Passing input ===");
const passResult = await graph.invoke({
    code: "function add(a, b) { return a + b; }",
    attempts: 0
});
console.log("\nFinal State (Passing):");
console.log(passResult);

console.log("\n=== Case 2: Failing input recovered on retry ===");
const retryPassResult = await graph.invoke({
    code: "function add(a, b) { return a - b; }",
    attempts: 0
});
console.log("\nFinal State (Recovered):");
console.log(retryPassResult);

console.log("\n=== Case 3: Unfixable input hits bounded retry limit ===");
const failResult = await graph.invoke({
    code: "function subtract(a, b) { return a - b; }",
    attempts: 0
});
console.log("\nFinal State (Failed):");
console.log(failResult);
