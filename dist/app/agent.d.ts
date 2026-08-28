export interface IMessage {
    role: 'user' | 'assistant';
    content: string;
}
export interface ITool {
    name: string;
    description: string;
    doc?: string;
    executor: (input: string) => Promise<string>;
}
export declare class AgentBuilder {
    instructions: string | undefined;
    toolList: ITool[];
    constructor();
    setInstructions(instructions: string): this;
    tool(t: ITool): this;
    build(): Agent;
}
export declare class Agent {
    private instructions;
    private messageHistory;
    private toolMap;
    private MAX_LOOP;
    private openai;
    constructor(builder: AgentBuilder);
    printsystemprompt(): void;
    static builder(): AgentBuilder;
    run(query: string): Promise<IMessage[]>;
}
//# sourceMappingURL=agent.d.ts.map