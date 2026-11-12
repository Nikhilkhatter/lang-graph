import { graph } from "./index.js";
import { Command } from "@langchain/langgraph";

const config1 = {
    configurable: {
        thread_id: "code-review-001"
    }
};

const config2 = {
    configurable: {
        thread_id: "code-review-002"
    }
};

// STEP 1: Start the workflow
const result1 = await graph.invoke({
    code: "function add(a, b) { return a - b; }"
}, config1);

console.log("\n--- Workflow started ---");
console.log("Interrupt:", result1.__interrupt__);

// STEP 2: Resume after human rejection
const result2 = await graph.invoke(
    new Command({ resume: "rejected" }),
    config1
);

console.log("\n--- Workflow resumed after rejection ---");
console.log("Interrupt:", result2.__interrupt__);

// STEP 3: Resume after human approval
const result3 = await graph.invoke(
    new Command({ resume: "approved" }),
    config1
);

console.log("\n--- Workflow completed ---");
console.log("Final result:", result3);
