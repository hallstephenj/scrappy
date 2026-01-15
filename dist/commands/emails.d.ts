export interface EmailsOptions {
    output?: string;
}
export declare function emailsCommand(url: string, options: EmailsOptions): Promise<void>;
