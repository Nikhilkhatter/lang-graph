import { graph } from "./index.js";

const config = {
    configurable: {
        thread_id: "postgres-test-002"
    }
};

const result = await graph.invoke({
    code: "function add(a, b) { return a - b; }"
}, config);

console.log("Workflow started.");
console.log("Interrupt:", result.__interrupt__);