export interface SocialOptions {
    output?: string;
}
export declare function socialCommand(url: string, options: SocialOptions): Promise<void>;
