import { fetchPage } from '../utils/fetcher.js';
import { success, error, info, heading, spinner, count, saveText } from '../utils/output.js';
import chalk from 'chalk';
export async function textCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, url: finalUrl } = await fetchPage(url);
        spin.succeed('Page loaded!');
        // Remove script, style, and other non-content elements
        $('script, style, noscript, iframe, svg, nav, footer, header, aside').remove();
        $('[role="navigation"], [role="banner"], [role="contentinfo"]').remove();
        $('[class*="nav"], [class*="menu"], [class*="sidebar"], [class*="footer"], [class*="header"]').remove();
        $('[class*="advertisement"], [class*="ad-"], [id*="ad-"]').remove();
        let text;
        if (options.paragraphs) {
            // Extract text paragraph by paragraph
            const paragraphs = [];
            // Get title
            const title = $('h1').first().text().trim() || $('title').text().trim();
            if (title) {
                paragraphs.push('# ' + title);
                paragraphs.push('');
            }
            // Get main content areas
            const mainContent = $('main, article, [role="main"], .content, .post, .article, .entry-content, #content');
            const contentRoot = mainContent.length > 0 ? mainContent.first() : $('body');
            // Extract headings and paragraphs
            contentRoot.find('h1, h2, h3, h4, h5, h6, p, li, blockquote').each((_, el) => {
                const tagName = el.tagName?.toLowerCase() || el.name?.toLowerCase() || '';
                const content = $(el).text().trim().replace(/\s+/g, ' ');
                if (!content || content.length < 10)
                    return;
                if (tagName.startsWith('h')) {
                    const level = parseInt(tagName[1]);
                    paragraphs.push('');
                    paragraphs.push('#'.repeat(level) + ' ' + content);
                    paragraphs.push('');
                }
                else if (tagName === 'li') {
                    paragraphs.push('• ' + content);
                }
                else if (tagName === 'blockquote') {
                    paragraphs.push('> ' + content);
                }
                else {
                    paragraphs.push(content);
                    paragraphs.push('');
                }
            });
            text = paragraphs.join('\n').replace(/\n{3,}/g, '\n\n').trim();
        }
        else {
            // Simple text extraction
            text = $('body').text()
                .replace(/\s+/g, ' ')
                .replace(/\n\s*\n/g, '\n\n')
                .trim();
        }
        if (options.includeLinks) {
            const links = [];
            $('a[href]').each((_, el) => {
                const href = $(el).attr('href');
                const linkText = $(el).text().trim();
                if (href && linkText && !href.startsWith('#') && !href.startsWith('javascript:')) {
                    links.push(`[${linkText}]: ${href}`);
                }
            });
            if (links.length > 0) {
                text += '\n\n---\nLinks:\n' + [...new Set(links)].join('\n');
            }
        }
        // Stats
        const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
        const charCount = text.length;
        const lineCount = text.split('\n').length;
        heading('Text Extracted');
        info(`Words: ${count(wordCount)} | Characters: ${count(charCount)} | Lines: ${count(lineCount)}`);
        if (options.output) {
            await saveText(text, options.output);
            success(`Saved to ${options.output}`);
        }
        else {
            console.log('\n' + chalk.dim('─'.repeat(60)));
            console.log(text.length > 2000 ? text.substring(0, 2000) + '\n\n[...truncated]' : text);
            console.log(chalk.dim('─'.repeat(60)));
            info('Use --output <file> to save full text');
        }
        success('Done!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
