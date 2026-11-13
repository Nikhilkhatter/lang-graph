import { graph } from "./index.js";
import { Command } from "@langchain/langgraph";

const config = {
    configurable: {
        thread_id: "postgres-test-002"
    }
};

const result = await graph.invoke(
    new Command({ resume: "approved" }),
    config
);

console.log("Workflow resumed.");
console.log("Result:", result);