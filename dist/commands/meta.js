import { fetchPage } from '../utils/fetcher.js';
import { success, error, heading, item, spinner, saveJson, info } from '../utils/output.js';
import chalk from 'chalk';
export async function metaCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, url: finalUrl } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const meta = {
            title: '',
            description: '',
            keywords: [],
            author: '',
            canonical: '',
            robots: '',
            viewport: '',
            charset: '',
            openGraph: {},
            twitter: {},
            schema: [],
            favicon: '',
            themeColor: '',
            language: '',
        };
        // Title
        meta.title = $('title').text().trim();
        // Standard meta tags
        meta.description = $('meta[name="description"]').attr('content') || '';
        meta.author = $('meta[name="author"]').attr('content') || '';
        meta.robots = $('meta[name="robots"]').attr('content') || '';
        meta.viewport = $('meta[name="viewport"]').attr('content') || '';
        meta.themeColor = $('meta[name="theme-color"]').attr('content') || '';
        // Keywords
        const keywordsStr = $('meta[name="keywords"]').attr('content') || '';
        meta.keywords = keywordsStr.split(',').map(k => k.trim()).filter(Boolean);
        // Charset
        const charsetMeta = $('meta[charset]').attr('charset') || '';
        const contentTypeMeta = $('meta[http-equiv="Content-Type"]').attr('content') || '';
        if (charsetMeta) {
            meta.charset = charsetMeta;
        }
        else if (contentTypeMeta.includes('charset=')) {
            meta.charset = contentTypeMeta.split('charset=')[1];
        }
        // Canonical
        meta.canonical = $('link[rel="canonical"]').attr('href') || '';
        // Language
        meta.language = $('html').attr('lang') || '';
        // Favicon
        meta.favicon = $('link[rel="icon"], link[rel="shortcut icon"]').first().attr('href') || '/favicon.ico';
        // Open Graph
        $('meta[property^="og:"]').each((_, el) => {
            const property = $(el).attr('property')?.replace('og:', '') || '';
            const content = $(el).attr('content') || '';
            if (property && content) {
                meta.openGraph[property] = content;
            }
        });
        // Twitter Cards
        $('meta[name^="twitter:"]').each((_, el) => {
            const name = $(el).attr('name')?.replace('twitter:', '') || '';
            const content = $(el).attr('content') || '';
            if (name && content) {
                meta.twitter[name] = content;
            }
        });
        // JSON-LD Schema
        $('script[type="application/ld+json"]').each((_, el) => {
            try {
                const json = JSON.parse($(el).html() || '{}');
                meta.schema.push(json);
            }
            catch {
                // Invalid JSON, skip
            }
        });
        // Display results
        heading('Page Metadata');
        console.log();
        console.log(chalk.bold('📄 Basic Info'));
        item(`Title: ${chalk.white(meta.title || chalk.dim('(none)'))}`);
        item(`Description: ${chalk.white(meta.description?.substring(0, 100) || chalk.dim('(none)'))}${meta.description?.length > 100 ? '...' : ''}`);
        item(`Language: ${chalk.white(meta.language || chalk.dim('(none)'))}`);
        item(`Charset: ${chalk.white(meta.charset || chalk.dim('(none)'))}`);
        if (meta.keywords.length > 0) {
            item(`Keywords: ${chalk.white(meta.keywords.slice(0, 5).join(', '))}${meta.keywords.length > 5 ? ` (+${meta.keywords.length - 5} more)` : ''}`);
        }
        console.log();
        console.log(chalk.bold('🔧 Technical'));
        item(`Canonical: ${chalk.cyan(meta.canonical || chalk.dim('(none)'))}`);
        item(`Robots: ${chalk.white(meta.robots || chalk.dim('(default: index, follow)'))}`);
        item(`Viewport: ${chalk.white(meta.viewport || chalk.dim('(none)'))}`);
        item(`Favicon: ${chalk.cyan(meta.favicon)}`);
        if (meta.themeColor)
            item(`Theme Color: ${chalk.hex(meta.themeColor)(meta.themeColor)}`);
        if (Object.keys(meta.openGraph).length > 0) {
            console.log();
            console.log(chalk.bold('📘 Open Graph (Facebook/LinkedIn)'));
            for (const [key, value] of Object.entries(meta.openGraph)) {
                item(`og:${key}: ${chalk.white(value.substring(0, 80))}${value.length > 80 ? '...' : ''}`);
            }
        }
        if (Object.keys(meta.twitter).length > 0) {
            console.log();
            console.log(chalk.bold('🐦 Twitter Card'));
            for (const [key, value] of Object.entries(meta.twitter)) {
                item(`twitter:${key}: ${chalk.white(value.substring(0, 80))}${value.length > 80 ? '...' : ''}`);
            }
        }
        if (meta.schema.length > 0) {
            console.log();
            console.log(chalk.bold('📊 Structured Data (JSON-LD)'));
            meta.schema.forEach((s, i) => {
                const type = s['@type'] || 'Unknown';
                item(`Schema ${i + 1}: ${chalk.magenta(type)}`);
            });
        }
        // SEO Score (fun feature!)
        console.log();
        console.log(chalk.bold('📈 Quick SEO Check'));
        let score = 0;
        const checks = [];
        checks.push({ pass: !!meta.title, message: 'Has title tag' });
        checks.push({ pass: meta.title.length >= 30 && meta.title.length <= 60, message: 'Title length (30-60 chars)' });
        checks.push({ pass: !!meta.description, message: 'Has meta description' });
        checks.push({ pass: meta.description.length >= 120 && meta.description.length <= 160, message: 'Description length (120-160 chars)' });
        checks.push({ pass: !!meta.canonical, message: 'Has canonical URL' });
        checks.push({ pass: !!meta.viewport, message: 'Mobile viewport set' });
        checks.push({ pass: Object.keys(meta.openGraph).length >= 3, message: 'Open Graph tags' });
        checks.push({ pass: meta.schema.length > 0, message: 'Has structured data' });
        checks.forEach(check => {
            if (check.pass)
                score++;
            item((check.pass ? chalk.green('✓') : chalk.red('✗')) + ' ' + check.message);
        });
        const percentage = Math.round((score / checks.length) * 100);
        const color = percentage >= 75 ? chalk.green : percentage >= 50 ? chalk.yellow : chalk.red;
        info(`\nSEO Score: ${color(percentage + '%')} (${score}/${checks.length})`);
        if (options.output) {
            await saveJson(meta, options.output);
            success(`Saved metadata to ${options.output}`);
        }
        success('\nDone!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
