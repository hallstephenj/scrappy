export interface ImagesOptions {
    output: string;
    minWidth?: number;
    minHeight?: number;
    download: boolean;
    types?: string;
}
export declare function imagesCommand(url: string, options: ImagesOptions): Promise<void>;
