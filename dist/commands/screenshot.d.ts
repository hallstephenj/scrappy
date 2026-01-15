export interface ScreenshotOptions {
    output: string;
    fullpage: boolean;
    width: number;
    height: number;
    delay: number;
    dark: boolean;
}
export declare function screenshotCommand(url: string, options: ScreenshotOptions): Promise<void>;
