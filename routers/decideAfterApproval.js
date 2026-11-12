export function decideAfterApproval(state) {
    if (state.approval === "approved") {
        return "approved";
    }

    if (state.reviewAttempts >= 2) {
        return "rejected";
    }

    return "revise";
}