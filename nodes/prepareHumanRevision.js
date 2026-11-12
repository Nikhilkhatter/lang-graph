export async function prepareHumanRevision() {
    return {
        attempts: 0,
        fixReason: "human_rejection",
        logs: [{
            node: "prepareHumanRevision",
            message: "Starting a new test cycle after human rejection"
        }]
    };
}