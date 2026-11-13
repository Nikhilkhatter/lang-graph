import {
    Annotation,
    StateGraph,
    START,
    END,
} from "@langchain/langgraph";
import { PostgresSaver } from "@langchain/langgraph-checkpoint-postgres";
import "dotenv/config";
import {
    analyzeCode,
    fixCode,
    generateCode,
    runTests,
    requestHumanApproval,
    rejectCode,
    prepareTestRetry
} from "./nodes/index.js";

import { decideNextStep } from "./routers/decideNextStep.js";
import { decideAfterApproval } from "./routers/decideAfterApproval.js";
import { prepareHumanRevision } from "./nodes/prepareHumanRevision.js";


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
    reviewAttempts: Annotation({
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
    fixReason: Annotation(),
    approval: Annotation()
});

// 2. Create checkpointer
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing");
}

export const checkpointer = PostgresSaver.fromConnString(
    process.env.DATABASE_URL
);

// Initialize database tables and migrations
await checkpointer.setup();

// 3. Build graph
const workflow = new StateGraph(ReviewState)
    .addNode("analyzeCode", analyzeCode)
    .addNode("generateCode", generateCode)
    .addNode("runTests", runTests)
    .addNode("fixCode", fixCode)
    .addNode("requestHumanApproval", requestHumanApproval)
    .addNode("rejectCode", rejectCode)
    .addNode("prepareTestRetry", prepareTestRetry)
    .addNode("prepareHumanRevision", prepareHumanRevision)

    .addEdge(START, "analyzeCode")
    .addEdge("analyzeCode", "generateCode")
    .addEdge("generateCode", "runTests")
    .addConditionalEdges("runTests", decideNextStep, {
        success: "requestHumanApproval",
        failure: END,
        fix: "prepareTestRetry"
    })
    .addEdge("prepareTestRetry", "fixCode")
    .addEdge("prepareHumanRevision", "fixCode")
    .addEdge("fixCode", "runTests")
    .addConditionalEdges("requestHumanApproval", decideAfterApproval, {
        approved: END,
        revise: "prepareHumanRevision",
        rejected: "rejectCode"
    })
    .addEdge("rejectCode", END);

// 4. Compile ONCE
export const graph = workflow.compile({ checkpointer });

// 5. Thread configuration
/* const approvalConfig = {
    configurable: {
        thread_id: "code-review-approved"
    }
};

const rejectionConfig = {
    configurable: {
        thread_id: "code-review-rejected"
    }
};

const result1 = await graph.invoke({
    code: "function add(a, b) { return a - b; }"
}, approvalConfig);

const approvedResult = await graph.invoke(
    new Command({ resume: "approved" }),
    approvalConfig
);

console.log("Approved workflow:", approvedResult.approval);

const result2 = await graph.invoke({
    code: "function add(a, b) { return a - b; }"
}, rejectionConfig);

const rejectedResult = await graph.invoke(
    new Command({ resume: "rejected" }),
    rejectionConfig
);

console.log("Rejected workflow:", rejectedResult.approval);
console.log("Last log:", rejectedResult.logs.at(-1));


const approvedSnapshot = await graph.getState(approvalConfig);
const rejectedSnapshot = await graph.getState(rejectionConfig);

console.log("Approved snapshot:", approvedSnapshot.values);
console.log("Rejected snapshot:", rejectedSnapshot.values); */

//graph.getStateHistory(config) - read graph checkpt history steps reverse in order
