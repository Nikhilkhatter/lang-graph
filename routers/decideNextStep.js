export function decideNextStep(state) {
    if (state.testResult === "passed") {
        return "success";
    }

    return "fix";
}