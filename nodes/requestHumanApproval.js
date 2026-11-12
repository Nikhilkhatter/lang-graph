import { interrupt } from "@langchain/langgraph";

export async function requestHumanApproval(state) {
    const decision = interrupt({
        message: "Please review the generated code.",
        generatedCode: state.generatedCode,
        question: "Do you approve this code?"
    });

    return {
        approval: decision,
        reviewAttempts: state.reviewAttempts + 1,
        logs: [{
            node: "requestHumanApproval",
            message: `Human decision: ${decision}`
        }]
    };
}