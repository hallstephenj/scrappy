import { fetchPage, resolveUrl } from '../utils/fetcher.js';
import { success, error, info, heading, item, spinner, count, link } from '../utils/output.js';
import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';
import sanitize from 'sanitize-filename';
export async function imagesCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, url: finalUrl } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const images = [];
        const seen = new Set();
        // Regular <img> tags
        $('img').each((_, el) => {
            const src = $(el).attr('src');
            if (src) {
                const fullUrl = resolveUrl(finalUrl, src);
                if (!seen.has(fullUrl)) {
                    seen.add(fullUrl);
                    images.push({
                        src: fullUrl,
                        alt: $(el).attr('alt') || '',
                        width: $(el).attr('width'),
                        height: $(el).attr('height'),
                        type: 'img',
                    });
                }
            }
            // Also check srcset
            const srcset = $(el).attr('srcset');
            if (srcset) {
                srcset.split(',').forEach(entry => {
                    const src = entry.trim().split(/\s+/)[0];
                    if (src) {
                        const fullUrl = resolveUrl(finalUrl, src);
                        if (!seen.has(fullUrl)) {
                            seen.add(fullUrl);
                            images.push({
                                src: fullUrl,
                                alt: $(el).attr('alt') || '',
                                type: 'srcset',
                            });
                        }
                    }
                });
            }
        });
        // <picture> source elements
        $('picture source').each((_, el) => {
            const srcset = $(el).attr('srcset');
            if (srcset) {
                srcset.split(',').forEach(entry => {
                    const src = entry.trim().split(/\s+/)[0];
                    if (src) {
                        const fullUrl = resolveUrl(finalUrl, src);
                        if (!seen.has(fullUrl)) {
                            seen.add(fullUrl);
                            images.push({
                                src: fullUrl,
                                alt: '',
                                type: 'srcset',
                            });
                        }
                    }
                });
            }
        });
        // Background images in inline styles
        $('[style*="background"]').each((_, el) => {
            const style = $(el).attr('style') || '';
            const matches = style.match(/url\(['"]?([^'")\s]+)['"]?\)/g);
            if (matches) {
                matches.forEach(match => {
                    const url = match.replace(/url\(['"]?([^'")\s]+)['"]?\)/, '$1');
                    const fullUrl = resolveUrl(finalUrl, url);
                    if (!seen.has(fullUrl)) {
                        seen.add(fullUrl);
                        images.push({
                            src: fullUrl,
                            alt: '',
                            type: 'background',
                        });
                    }
                });
            }
        });
        // Open Graph images
        $('meta[property="og:image"]').each((_, el) => {
            const content = $(el).attr('content');
            if (content) {
                const fullUrl = resolveUrl(finalUrl, content);
                if (!seen.has(fullUrl)) {
                    seen.add(fullUrl);
                    images.push({
                        src: fullUrl,
                        alt: 'Open Graph Image',
                        type: 'og',
                    });
                }
            }
        });
        // Favicons and icons
        $('link[rel*="icon"]').each((_, el) => {
            const href = $(el).attr('href');
            if (href) {
                const fullUrl = resolveUrl(finalUrl, href);
                if (!seen.has(fullUrl)) {
                    seen.add(fullUrl);
                    images.push({
                        src: fullUrl,
                        alt: 'Favicon',
                        type: 'favicon',
                    });
                }
            }
        });
        // Filter by type if specified
        let filteredImages = images;
        if (options.types) {
            const allowedTypes = options.types.toLowerCase().split(',').map(t => t.trim());
            filteredImages = images.filter(img => {
                const ext = path.extname(new URL(img.src).pathname).toLowerCase().slice(1);
                return allowedTypes.includes(ext);
            });
        }
        heading(`Found ${count(filteredImages.length)} images`);
        // Group by type
        const byType = {
            img: filteredImages.filter(i => i.type === 'img'),
            srcset: filteredImages.filter(i => i.type === 'srcset'),
            background: filteredImages.filter(i => i.type === 'background'),
            og: filteredImages.filter(i => i.type === 'og'),
            favicon: filteredImages.filter(i => i.type === 'favicon'),
        };
        for (const [type, imgs] of Object.entries(byType)) {
            if (imgs.length > 0) {
                info(`${type}: ${imgs.length}`);
            }
        }
        if (!options.download) {
            console.log();
            filteredImages.forEach(img => {
                item(link(img.src) + (img.alt ? ` (${img.alt})` : ''));
            });
            info(`\nUse --download to save all images to ${options.output}`);
        }
        else {
            // Download images
            await fs.mkdir(options.output, { recursive: true });
            const downloadSpin = spinner(`Downloading ${filteredImages.length} images...`);
            downloadSpin.start();
            let downloaded = 0;
            let failed = 0;
            for (const img of filteredImages) {
                try {
                    const response = await axios.get(img.src, {
                        responseType: 'arraybuffer',
                        timeout: 30000,
                        headers: {
                            'User-Agent': 'Scrappy/1.0',
                        },
                    });
                    // Generate filename
                    let filename = path.basename(new URL(img.src).pathname);
                    if (!filename || filename === '/') {
                        filename = `image_${downloaded + 1}`;
                    }
                    filename = sanitize(filename);
                    // Add extension if missing
                    const contentType = response.headers['content-type'];
                    if (contentType && !path.extname(filename)) {
                        const ext = contentType.split('/')[1]?.split(';')[0];
                        if (ext)
                            filename += '.' + ext;
                    }
                    // Avoid overwriting
                    let finalPath = path.join(options.output, filename);
                    let counter = 1;
                    while (await fs.access(finalPath).then(() => true).catch(() => false)) {
                        const ext = path.extname(filename);
                        const base = path.basename(filename, ext);
                        finalPath = path.join(options.output, `${base}_${counter}${ext}`);
                        counter++;
                    }
                    await fs.writeFile(finalPath, response.data);
                    downloaded++;
                    downloadSpin.text = `Downloading... ${downloaded}/${filteredImages.length}`;
                }
                catch (e) {
                    failed++;
                }
            }
            downloadSpin.succeed(`Downloaded ${downloaded} images to ${options.output}`);
            if (failed > 0) {
                error(`${failed} images failed to download`);
            }
        }
        success('Done!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
