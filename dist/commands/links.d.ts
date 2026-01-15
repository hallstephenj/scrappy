export interface LinksOptions {
    sameDomain: boolean;
    external: boolean;
    filter?: string;
    output?: string;
    format: 'table' | 'json' | 'csv' | 'list';
}
export declare function linksCommand(url: string, options: LinksOptions): Promise<void>;
