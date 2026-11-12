export function decideNextStep(state) {
    if (state.testResult === "passed") {
        return "success";
    }

    if (state.attempts >= 3) {
        return "failure";
    }

    return "fix";
}
