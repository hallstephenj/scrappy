import * as cheerio from 'cheerio';
export interface FetchResult {
    html: string;
    $: ReturnType<typeof cheerio.load>;
    url: string;
    status: number;
    contentType: string;
}
export interface FetchOptions {
    userAgent?: string;
    timeout?: number;
    followRedirects?: boolean;
}
export declare function fetchPage(url: string, options?: FetchOptions): Promise<FetchResult>;
export declare function resolveUrl(base: string, relative: string): string;
export declare function getDomain(url: string): string;
export declare function getBasePath(url: string): string;
