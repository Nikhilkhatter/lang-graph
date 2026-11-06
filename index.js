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
    attempts: Annotation(),
    logs: Annotation({
        reducer: (existing, update) => [...existing, ...update],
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
const result = await graph.invoke({
    code: "function add(a, b) { return a + b; }",
    attempts: 0
});

console.log("\nFinal State:");
console.log(result);
