import { graph } from "./index.js";
import { Command } from "@langchain/langgraph";

const config = {
    configurable: {
        thread_id: "code-review-001"
    }
};

const result = await graph.invoke(
    new Command({ resume: "approved" }),
    config
);

console.log("Workflow resumed.");
console.log("Result:", result);