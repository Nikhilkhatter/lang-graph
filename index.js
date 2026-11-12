import {
    Annotation,
    StateGraph,
    START,
    END,
    MemorySaver,
    Command
} from "@langchain/langgraph";

import {
    analyzeCode,
    fixCode,
    generateCode,
    runTests,
    requestHumanApproval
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
    }),
    approval: Annotation()
});

// 2. Create checkpointer
const checkpointer = new MemorySaver();

// 3. Build graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)
    .addNode("fixCode", fixCode)
    .addNode("requestHumanApproval", requestHumanApproval)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")

    .addConditionalEdges("runTests", decideNextStep, {
        success: "requestHumanApproval",
        failure: END,
        fix: "fixCode"
    })

    .addEdge("fixCode", "runTests")
    .addEdge("requestHumanApproval", END);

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

const resumedResult = await graph.invoke(
    new Command({
        resume: "approved"
    }),
    config
);

console.log("\nResumed Final State:");
console.log(resumedResult);


/* console.log("\nFinal State:");
console.log(result); */

const snapshot = await graph.getState(config);

console.log("\nSaved Checkpoint State:");
console.log(snapshot.values);

// 7. Inspect intermediate checkpoints saved by MemorySaver
/* console.log("\nCheckpoint History (latest -> earliest):");
for await (const step of graph.getStateHistory(config)) {
    console.log({
        step: step.metadata?.step,
        next: step.next,
        attempts: step.values.attempts,
        testResult: step.values.testResult,
        generatedCode: step.values.generatedCode,
        checkpointId: step.config.configurable.checkpoint_id
    });
} */
