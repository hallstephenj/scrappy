import puppeteer from 'puppeteer';
import { success, error, heading, info, spinner } from '../utils/output.js';
import chalk from 'chalk';
import path from 'path';
import fs from 'fs/promises';
export async function screenshotCommand(url, options) {
    const spin = spinner(`Launching browser...`);
    spin.start();
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        spin.text = 'Opening page...';
        const page = await browser.newPage();
        // Set viewport
        await page.setViewport({
            width: options.width,
            height: options.height,
            deviceScaleFactor: 2, // Retina quality
        });
        // Dark mode preference
        if (options.dark) {
            await page.emulateMediaFeatures([
                { name: 'prefers-color-scheme', value: 'dark' },
            ]);
        }
        // Navigate
        spin.text = `Loading ${url}...`;
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 60000,
        });
        // Optional delay for JS to settle
        if (options.delay > 0) {
            spin.text = `Waiting ${options.delay}ms for page to settle...`;
            await new Promise(resolve => setTimeout(resolve, options.delay));
        }
        // Take screenshot
        spin.text = 'Taking screenshot...';
        // Ensure output directory exists
        await fs.mkdir(path.dirname(options.output), { recursive: true });
        await page.screenshot({
            path: options.output,
            fullPage: options.fullpage,
            type: options.output.endsWith('.png') ? 'png' : 'jpeg',
            quality: options.output.endsWith('.png') ? undefined : 90,
        });
        // Get page info
        const title = await page.title();
        const dimensions = await page.evaluate(() => ({
            width: document.documentElement.scrollWidth,
            height: document.documentElement.scrollHeight,
        }));
        spin.succeed('Screenshot captured!');
        heading('Screenshot Info');
        info(`Page Title: ${chalk.cyan(title)}`);
        info(`Page Size: ${chalk.cyan(dimensions.width)}x${chalk.cyan(dimensions.height)}px`);
        info(`Viewport: ${chalk.cyan(options.width)}x${chalk.cyan(options.height)}px`);
        info(`Full Page: ${options.fullpage ? chalk.green('Yes') : chalk.yellow('No')}`);
        info(`Output: ${chalk.cyan(options.output)}`);
        // File size
        const stats = await fs.stat(options.output);
        const sizeKB = (stats.size / 1024).toFixed(1);
        info(`File Size: ${chalk.cyan(sizeKB)}KB`);
        success('\nDone! Screenshot saved.');
    }
    catch (e) {
        spin.fail('Screenshot failed');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
    finally {
        if (browser) {
            await browser.close();
        }
    }
}
