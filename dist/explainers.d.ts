interface Explainer {
    title: string;
    eli10: string;
    usage: string;
    example: string;
    funFact?: string;
}
export declare const explainers: Record<string, Explainer>;
export declare function showExplainer(command: string): void;
export declare function listAllCommands(): void;
export {};
