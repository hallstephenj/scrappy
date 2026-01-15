export interface TablesOptions {
    output?: string;
    format: 'json' | 'csv';
    table?: number;
}
export declare function tablesCommand(url: string, options: TablesOptions): Promise<void>;
