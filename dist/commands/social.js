import { fetchPage, resolveUrl } from '../utils/fetcher.js';
import { success, error, heading, spinner, count, saveJson } from '../utils/output.js';
import chalk from 'chalk';
const socialPatterns = [
    {
        platform: 'Twitter/X',
        pattern: /(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]+)/i,
        icon: '🐦',
        extractUsername: (url) => url.match(/(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]+)/i)?.[1] || '',
    },
    {
        platform: 'Facebook',
        pattern: /facebook\.com\/([a-zA-Z0-9.]+)/i,
        icon: '📘',
        extractUsername: (url) => url.match(/facebook\.com\/([a-zA-Z0-9.]+)/i)?.[1] || '',
    },
    {
        platform: 'Instagram',
        pattern: /instagram\.com\/([a-zA-Z0-9_.]+)/i,
        icon: '📸',
        extractUsername: (url) => url.match(/instagram\.com\/([a-zA-Z0-9_.]+)/i)?.[1] || '',
    },
    {
        platform: 'LinkedIn',
        pattern: /linkedin\.com\/(company|in)\/([a-zA-Z0-9-]+)/i,
        icon: '💼',
        extractUsername: (url) => {
            const match = url.match(/linkedin\.com\/(company|in)\/([a-zA-Z0-9-]+)/i);
            return match ? `${match[1]}/${match[2]}` : '';
        },
    },
    {
        platform: 'YouTube',
        pattern: /youtube\.com\/(channel|user|c|@)\/([a-zA-Z0-9_-]+)/i,
        icon: '📺',
        extractUsername: (url) => {
            const match = url.match(/youtube\.com\/(channel|user|c|@)\/([a-zA-Z0-9_-]+)/i);
            return match ? match[2] : '';
        },
    },
    {
        platform: 'TikTok',
        pattern: /tiktok\.com\/@([a-zA-Z0-9_.]+)/i,
        icon: '🎵',
        extractUsername: (url) => url.match(/tiktok\.com\/@([a-zA-Z0-9_.]+)/i)?.[1] || '',
    },
    {
        platform: 'GitHub',
        pattern: /github\.com\/([a-zA-Z0-9-]+)/i,
        icon: '🐙',
        extractUsername: (url) => url.match(/github\.com\/([a-zA-Z0-9-]+)/i)?.[1] || '',
    },
    {
        platform: 'Pinterest',
        pattern: /pinterest\.com\/([a-zA-Z0-9_]+)/i,
        icon: '📌',
        extractUsername: (url) => url.match(/pinterest\.com\/([a-zA-Z0-9_]+)/i)?.[1] || '',
    },
    {
        platform: 'Reddit',
        pattern: /reddit\.com\/(r|user)\/([a-zA-Z0-9_]+)/i,
        icon: '🔴',
        extractUsername: (url) => {
            const match = url.match(/reddit\.com\/(r|user)\/([a-zA-Z0-9_]+)/i);
            return match ? `${match[1]}/${match[2]}` : '';
        },
    },
    {
        platform: 'Discord',
        pattern: /discord\.(gg|com\/invite)\/([a-zA-Z0-9]+)/i,
        icon: '💬',
        extractUsername: (url) => url.match(/discord\.(gg|com\/invite)\/([a-zA-Z0-9]+)/i)?.[2] || '',
    },
    {
        platform: 'Telegram',
        pattern: /t\.me\/([a-zA-Z0-9_]+)/i,
        icon: '✈️',
        extractUsername: (url) => url.match(/t\.me\/([a-zA-Z0-9_]+)/i)?.[1] || '',
    },
    {
        platform: 'WhatsApp',
        pattern: /wa\.me\/([0-9]+)/i,
        icon: '📱',
        extractUsername: (url) => url.match(/wa\.me\/([0-9]+)/i)?.[1] || '',
    },
    {
        platform: 'Snapchat',
        pattern: /snapchat\.com\/add\/([a-zA-Z0-9_.-]+)/i,
        icon: '👻',
        extractUsername: (url) => url.match(/snapchat\.com\/add\/([a-zA-Z0-9_.-]+)/i)?.[1] || '',
    },
    {
        platform: 'Medium',
        pattern: /medium\.com\/@?([a-zA-Z0-9_.-]+)/i,
        icon: '📝',
        extractUsername: (url) => url.match(/medium\.com\/@?([a-zA-Z0-9_.-]+)/i)?.[1] || '',
    },
    {
        platform: 'Twitch',
        pattern: /twitch\.tv\/([a-zA-Z0-9_]+)/i,
        icon: '🎮',
        extractUsername: (url) => url.match(/twitch\.tv\/([a-zA-Z0-9_]+)/i)?.[1] || '',
    },
    {
        platform: 'Spotify',
        pattern: /open\.spotify\.com\/(artist|user|show)\/([a-zA-Z0-9]+)/i,
        icon: '🎧',
        extractUsername: (url) => {
            const match = url.match(/open\.spotify\.com\/(artist|user|show)\/([a-zA-Z0-9]+)/i);
            return match ? match[2] : '';
        },
    },
    {
        platform: 'SoundCloud',
        pattern: /soundcloud\.com\/([a-zA-Z0-9-]+)/i,
        icon: '🔊',
        extractUsername: (url) => url.match(/soundcloud\.com\/([a-zA-Z0-9-]+)/i)?.[1] || '',
    },
    {
        platform: 'Mastodon',
        pattern: /([a-zA-Z0-9.-]+)\/@([a-zA-Z0-9_]+)/i,
        icon: '🐘',
    },
    {
        platform: 'Bluesky',
        pattern: /bsky\.app\/profile\/([a-zA-Z0-9.-]+)/i,
        icon: '🦋',
        extractUsername: (url) => url.match(/bsky\.app\/profile\/([a-zA-Z0-9.-]+)/i)?.[1] || '',
    },
    {
        platform: 'Threads',
        pattern: /threads\.net\/@?([a-zA-Z0-9_.]+)/i,
        icon: '🧵',
        extractUsername: (url) => url.match(/threads\.net\/@?([a-zA-Z0-9_.]+)/i)?.[1] || '',
    },
];
export async function socialCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, url: finalUrl } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const socialLinks = [];
        const seen = new Set();
        // Find all links
        $('a[href]').each((_, el) => {
            const href = $(el).attr('href');
            if (!href)
                return;
            const fullUrl = resolveUrl(finalUrl, href);
            for (const { platform, pattern, icon, extractUsername } of socialPatterns) {
                if (pattern.test(fullUrl)) {
                    // Normalize URL for deduplication
                    const normalizedUrl = fullUrl.toLowerCase().split('?')[0].replace(/\/$/, '');
                    if (seen.has(normalizedUrl))
                        continue;
                    seen.add(normalizedUrl);
                    const username = extractUsername ? extractUsername(fullUrl) : undefined;
                    socialLinks.push({ platform, url: fullUrl, username, icon });
                    break;
                }
            }
        });
        heading(`Found ${count(socialLinks.length)} social links`);
        if (socialLinks.length === 0) {
            console.log(chalk.yellow('\n  No social media links found on this page.'));
            console.log(chalk.dim('  Tip: Try looking at the footer or contact page!'));
        }
        else {
            // Group by platform
            const byPlatform = new Map();
            socialLinks.forEach(link => {
                const existing = byPlatform.get(link.platform) || [];
                existing.push(link);
                byPlatform.set(link.platform, existing);
            });
            console.log();
            for (const [platform, links] of byPlatform) {
                links.forEach(link => {
                    const usernameStr = link.username ? chalk.cyan(`@${link.username}`) : '';
                    console.log(`  ${link.icon} ${chalk.bold(platform.padEnd(12))} ${usernameStr}`);
                    console.log(chalk.dim(`     ${link.url}`));
                });
            }
            if (options.output) {
                await saveJson(socialLinks, options.output);
                success(`\nSaved ${socialLinks.length} social links to ${options.output}`);
            }
        }
        success('\nDone!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
