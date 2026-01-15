import { fetchPage, resolveUrl, getDomain } from '../utils/fetcher.js';
import { success, error, info, heading, spinner, count, link, createTable, saveJson, saveCsv } from '../utils/output.js';
import chalk from 'chalk';
export async function linksCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, url: finalUrl } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const sourceDomain = getDomain(finalUrl);
        const links = [];
        const seen = new Set();
        const fileExtensions = [
            'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
            'zip', 'rar', '7z', 'tar', 'gz',
            'mp3', 'mp4', 'wav', 'avi', 'mkv', 'mov',
            'jpg', 'jpeg', 'png', 'gif', 'svg', 'webp',
            'txt', 'csv', 'json', 'xml',
        ];
        $('a[href]').each((_, el) => {
            const href = $(el).attr('href');
            if (!href)
                return;
            // Skip javascript:, mailto:, tel:, #anchors
            if (href.startsWith('javascript:') || href.startsWith('mailto:') ||
                href.startsWith('tel:') || href === '#' || href.startsWith('#')) {
                return;
            }
            const fullUrl = resolveUrl(finalUrl, href);
            if (seen.has(fullUrl))
                return;
            seen.add(fullUrl);
            const linkDomain = getDomain(fullUrl);
            const isInternal = linkDomain === sourceDomain;
            // Check if it's a file
            const ext = fullUrl.split('.').pop()?.toLowerCase().split('?')[0];
            const isFile = ext ? fileExtensions.includes(ext) : false;
            const linkInfo = {
                href: fullUrl,
                text: $(el).text().trim().substring(0, 100) || '[no text]',
                type: isInternal ? 'internal' : 'external',
                isFile,
                fileType: isFile ? ext : undefined,
            };
            links.push(linkInfo);
        });
        // Apply filters
        let filteredLinks = links;
        if (options.sameDomain) {
            filteredLinks = filteredLinks.filter(l => l.type === 'internal');
        }
        if (options.external) {
            filteredLinks = filteredLinks.filter(l => l.type === 'external');
        }
        if (options.filter) {
            const pattern = options.filter.replace(/\*/g, '.*');
            const regex = new RegExp(pattern, 'i');
            filteredLinks = filteredLinks.filter(l => regex.test(l.href));
        }
        heading(`Found ${count(filteredLinks.length)} links`);
        // Stats
        const internal = filteredLinks.filter(l => l.type === 'internal').length;
        const external = filteredLinks.filter(l => l.type === 'external').length;
        const files = filteredLinks.filter(l => l.isFile).length;
        info(`Internal: ${internal} | External: ${external} | Files: ${files}`);
        // Output
        if (options.format === 'table') {
            const table = createTable(['Type', 'Link', 'Text']);
            filteredLinks.slice(0, 50).forEach(l => {
                const typeIcon = l.type === 'internal' ? chalk.green('INT') : chalk.blue('EXT');
                const fileIcon = l.isFile ? chalk.yellow(` [${l.fileType}]`) : '';
                table.push([
                    typeIcon + fileIcon,
                    l.href.length > 60 ? l.href.substring(0, 57) + '...' : l.href,
                    l.text.length > 40 ? l.text.substring(0, 37) + '...' : l.text,
                ]);
            });
            console.log('\n' + table.toString());
            if (filteredLinks.length > 50) {
                info(`Showing 50 of ${filteredLinks.length} links. Use --output to save all.`);
            }
        }
        else if (options.format === 'list') {
            console.log();
            filteredLinks.forEach(l => {
                const prefix = l.type === 'internal' ? chalk.green('→') : chalk.blue('↗');
                console.log(`${prefix} ${link(l.href)}`);
            });
        }
        else if (options.output) {
            if (options.format === 'json') {
                await saveJson(filteredLinks, options.output);
                success(`Saved ${filteredLinks.length} links to ${options.output}`);
            }
            else if (options.format === 'csv') {
                const rows = [
                    ['URL', 'Text', 'Type', 'Is File', 'File Type'],
                    ...filteredLinks.map(l => [l.href, l.text, l.type, String(l.isFile), l.fileType || '']),
                ];
                await saveCsv(rows, options.output);
                success(`Saved ${filteredLinks.length} links to ${options.output}`);
            }
        }
        success('Done!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
