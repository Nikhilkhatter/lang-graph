import {
    Annotation,
    StateGraph,
    START,
    END,
    MemorySaver
} from "@langchain/langgraph";

import {
    analyzeCode,
    fixCode,
    generateCode,
    runTests
} from "./nodes/index.js";

import { decideNextStep } from "./routers/decideNextStep.js";

// 1. Define shared state
const ReviewState = Annotation.Root({
    code: Annotation(),
    analysis: Annotation(),
    generatedCode: Annotation(),
    testResult: Annotation(),

    attempts: Annotation({
        reducer: (_, update) => update,
        default: () => 0
    }),

    logs: Annotation({
        reducer: (existing, update) => [
            ...existing,
            ...(update == null
                ? []
                : Array.isArray(update)
                    ? update
                    : [update])
        ],
        default: () => []
    })
});

// 2. Create checkpointer
const checkpointer = new MemorySaver();

// 3. Build graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)
    .addNode("fixCode", fixCode)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")

    .addConditionalEdges("runTests", decideNextStep, {
        success: END,
        failure: END,
        fix: "fixCode"
    })

    .addEdge("fixCode", "runTests");

// 4. Compile ONCE
const graph = workflow.compile({ checkpointer });

// 5. Thread configuration
const config = {
    configurable: {
        thread_id: "code-review-1"
    }
};

// 6. Execute the workflow
const result = await graph.invoke({
    code: "function add(a, b) { return a - b; }"
}, config);

console.log("\nFinal State:");
console.log(result);

const snapshot = await graph.getState(config);

console.log("\nSaved Checkpoint State:");
console.log(snapshot.values);

// 7. Inspect intermediate checkpoints saved by MemorySaver
console.log("\nCheckpoint History (latest -> earliest):");
for await (const step of graph.getStateHistory(config)) {
    console.log({
        step: step.metadata?.step,
        next: step.next,
        attempts: step.values.attempts,
        testResult: step.values.testResult,
        generatedCode: step.values.generatedCode,
        checkpointId: step.config.configurable.checkpoint_id
    });
}
