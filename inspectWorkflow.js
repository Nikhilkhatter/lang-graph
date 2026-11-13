
import { graph } from "./index.js";

const config = {
    configurable: {
        thread_id: "postgres-test-002"
    }
};

const state = await graph.getState(config);

console.log("Current values:", state.values);
console.log("Next nodes:", state.next);
console.log("Tasks:", state.tasks);
