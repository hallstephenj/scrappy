export interface HeadersOptions {
    output?: string;
}
export declare function headersCommand(url: string, options: HeadersOptions): Promise<void>;
