import openai from "openai";
import { HARNESS_PROMPT } from "./config.js";
export class AgentBuilder {
    instructions;
    toolList;
    constructor() {
        this.toolList = [];
    }
    setInstructions(instructions) {
        this.instructions = instructions;
        return this;
    }
    tool(t) {
        this.toolList.push(t);
        return this;
    }
    build() {
        return new Agent(this);
    }
}
export class Agent {
    instructions;
    messageHistory;
    toolMap;
    MAX_LOOP = 30;
    openai;
    constructor(builder) {
        this.toolMap = new Map();
        this.openai = new openai({
            apiKey: process.env.MISTRAL_API_KEY ?? "",
            baseURL: "https://api.mistral.ai/v1"
        });
        for (const t of builder.toolList) {
            this.toolMap.set(t.name, t);
        }
        this.instructions = `
        ${HARNESS_PROMPT}\n\n
        System Prompt:
        ${builder.instructions}
        Available tools: 
        ${builder.toolList.map(t => JSON.stringify({ functionName: t.name, functionDesc: t.description, functionDoc: t.doc })).join("\n")}

        `;
        this.messageHistory = [];
    }
    printsystemprompt() {
        console.log(this.instructions);
    }
    static builder() {
        return new AgentBuilder();
    }
    async run(query) {
        this.messageHistory.push({ role: 'user', content: query });
        for (let i = 0; i < this.MAX_LOOP; i++) {
            const llmResponse = await this.openai.chat.completions.create({
                model: 'mistral-small-latest',
                messages: [{ role: 'system', content: this.instructions },
                    ...this.messageHistory.map(e => ({ role: e.role, content: e.content }))
                ]
            });
            const rawResponse = llmResponse.choices[0]?.message.content;
            const cleanedResponse = rawResponse
                .replace(/^```json\s*/, "")
                .replace(/\s*```$/, "");
            console.log(rawResponse);
            const parsedResult = JSON.parse(cleanedResponse);
            const step = String(parsedResult.step ?? "").toLowerCase();
            if (step === "tool_request") {
                this.messageHistory.push({ role: 'assistant', content: rawResponse });
                const { functionName, input } = parsedResult;
                const tool = this.toolMap.get(functionName);
                if (!tool) {
                    this.messageHistory.push({ role: 'user', content: `[TOOL_RESULT_ERROR] Function with name ${functionName} does not exist!` });
                }
                else {
                    const toolResult = await tool.executor(input);
                    this.messageHistory.push({
                        role: 'user', content: JSON.stringify({
                            functionName,
                            input,
                            toolResult
                        })
                    });
                }
                continue;
            }
            if (step === "output") {
                this.messageHistory.push({ role: 'assistant', content: rawResponse });
                return this.messageHistory;
            }
            this.messageHistory.push({ role: 'assistant', content: rawResponse });
            this.messageHistory.push({ role: 'user', content: "[CONTINUE] Analyse the assistant's last message and continue the pipeline. Output the next step you want to take. If you are done, output the OUTPUT step." });
        }
        throw new Error("Agent did not produce an output after the maximum number of loops.");
    }
}
//# sourceMappingURL=agent.js.map