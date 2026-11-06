export async function generateCode(state) {
    console.log("Generating code...", state);

    return {
        generatedCode: state.code,
        logs: ["Code generation completed"]
    };
}

