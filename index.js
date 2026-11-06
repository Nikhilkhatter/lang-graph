import {
    Annotation,
    StateGraph,
    START,
    END
} from "@langchain/langgraph";
import {
    analyzeCode,
    generateCode,
    runTests
} from "./nodes/index.js";

// 1. Define the shared state
const ReviewState = Annotation.Root({
    code: Annotation(),
    analysis: Annotation(),
    generatedCode: Annotation(),
    testResult: Annotation()
});

// 2. Build the graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")
    .addEdge("runTests", END);

// 3. Compile the graph
const graph = workflow.compile();

// 4. Execute the graph
const result = await graph.invoke({
    code: "function add(a, b) { return a + b; }"
});

console.log("\nFinal State:");
console.log(result);
