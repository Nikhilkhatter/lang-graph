export async function rejectCode(state) {
    console.log("Code rejected by human reviewer.");

    return {
        logs: [{
            node: "rejectCode",
            message: "Code rejected by human reviewer"
        }]
    };
}