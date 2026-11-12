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

// 5. Helper to create independent thread configurations
const createConfig = (threadId) => ({
    configurable: {
        thread_id: threadId
    }
});

// 6. Execute three independent workflows
const cases = [
    {
        name: "Passing input",
        threadId: "code-review-pass",
        code: "function add(a, b) { return a + b; }"
    },
    {
        name: "Recovered input",
        threadId: "code-review-retry",
        code: "function add(a, b) { return a - b; }"
    },
    {
        name: "Unfixable input",
        threadId: "code-review-fail",
        code: "function subtract(a, b) { return a - b; }"
    }
];

for (const testCase of cases) {
    const config = createConfig(testCase.threadId);

    console.log(`\n=== ${testCase.name} ===`);

    const result = await graph.invoke({
        code: testCase.code,
    }, config);

    console.log("Final State:");
    console.log(result);

    const snapshot = await graph.getState(config);

    console.log("Saved Checkpoint State:");
    console.log(snapshot.values);
}
