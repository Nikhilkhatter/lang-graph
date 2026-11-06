export async function generateCode(state) {
    console.log("Generating code...", state);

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

