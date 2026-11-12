export async function generateCode(state) {
    console.log("Generating code...");

    return {
        generatedCode: state.code,
        logs: [
            {
                node: "generateCode",
                message: "Code generation completed"
            }
        ]
    };
}
