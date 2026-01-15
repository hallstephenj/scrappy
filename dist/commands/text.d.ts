export interface TextOptions {
    output?: string;
    includeLinks: boolean;
    paragraphs: boolean;
}
export declare function textCommand(url: string, options: TextOptions): Promise<void>;
