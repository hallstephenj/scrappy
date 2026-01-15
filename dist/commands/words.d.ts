export interface WordsOptions {
    output?: string;
    top: number;
    minLength: number;
}
export declare function wordsCommand(url: string, options: WordsOptions): Promise<void>;
