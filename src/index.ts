#!/usr/bin/env node

import { Command } from 'commander';
import { banner, randomFact, info, error } from './utils/output.js';
import { showExplainer, listAllCommands } from './explainers.js';
import { imagesCommand, type ImagesOptions } from './commands/images.js';
import { linksCommand, type LinksOptions } from './commands/links.js';
import { textCommand, type TextOptions } from './commands/text.js';
import { emailsCommand, type EmailsOptions } from './commands/emails.js';
import { metaCommand, type MetaOptions } from './commands/meta.js';
import { tablesCommand, type TablesOptions } from './commands/tables.js';
import { socialCommand, type SocialOptions } from './commands/social.js';
import { headersCommand, type HeadersOptions } from './commands/headers.js';
import { wordsCommand, type WordsOptions } from './commands/words.js';
import { screenshotCommand, type ScreenshotOptions } from './commands/screenshot.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('scrappy')
  .description(chalk.cyan('🔧 The Swiss Army Knife of Web Scraping\n') +
    chalk.dim('   If it\'s on the web, Scrappy can grab it!'))
  .version('1.0.0')
  .hook('preAction', () => {
    banner();
  });

// ==================== EXPLAIN COMMAND ====================
program
  .command('explain [command]')
  .description('Learn how a command works (explain like I\'m 10!)')
  .action((command?: string) => {
    if (command) {
      showExplainer(command);
    } else {
      listAllCommands();
    }
    randomFact();
  });

// ==================== IMAGES COMMAND ====================
program
  .command('images <url>')
  .description('Download all images from a webpage')
  .option('-o, --output <dir>', 'Output directory', './scrappy-images')
  .option('-d, --download', 'Actually download the images', false)
  .option('-t, --types <types>', 'Filter by file types (comma-separated: jpg,png,gif)')
  .option('--min-width <px>', 'Minimum image width')
  .option('--min-height <px>', 'Minimum image height')
  .action(async (url: string, options: ImagesOptions) => {
    await imagesCommand(url, options);
    randomFact();
  });

// ==================== LINKS COMMAND ====================
program
  .command('links <url>')
  .description('Extract all links from a webpage')
  .option('-s, --same-domain', 'Only show links to the same domain', false)
  .option('-e, --external', 'Only show external links', false)
  .option('-f, --filter <pattern>', 'Filter URLs by pattern (supports * wildcard)')
  .option('-o, --output <file>', 'Save results to file')
  .option('--format <format>', 'Output format: table, json, csv, list', 'table')
  .action(async (url: string, options: LinksOptions) => {
    await linksCommand(url, options);
    randomFact();
  });

// ==================== TEXT COMMAND ====================
program
  .command('text <url>')
  .description('Extract clean text content from a webpage')
  .option('-o, --output <file>', 'Save text to file')
  .option('-l, --include-links', 'Include links at the end', false)
  .option('-p, --paragraphs', 'Preserve paragraph structure', true)
  .action(async (url: string, options: TextOptions) => {
    await textCommand(url, options);
    randomFact();
  });

// ==================== EMAILS COMMAND ====================
program
  .command('emails <url>')
  .description('Find all email addresses on a webpage')
  .option('-o, --output <file>', 'Save emails to JSON file')
  .action(async (url: string, options: EmailsOptions) => {
    await emailsCommand(url, options);
    randomFact();
  });

// ==================== META COMMAND ====================
program
  .command('meta <url>')
  .description('Extract all metadata and SEO info from a webpage')
  .option('-o, --output <file>', 'Save metadata to JSON file')
  .action(async (url: string, options: MetaOptions) => {
    await metaCommand(url, options);
    randomFact();
  });

// ==================== TABLES COMMAND ====================
program
  .command('tables <url>')
  .description('Extract HTML tables as JSON or CSV')
  .option('-o, --output <file>', 'Save tables to file')
  .option('--format <format>', 'Output format: json, csv', 'json')
  .option('-t, --table <number>', 'Extract specific table (1-indexed)', parseInt)
  .action(async (url: string, options: TablesOptions) => {
    await tablesCommand(url, options);
    randomFact();
  });

// ==================== SOCIAL COMMAND ====================
program
  .command('social <url>')
  .description('Find all social media links on a webpage')
  .option('-o, --output <file>', 'Save links to JSON file')
  .action(async (url: string, options: SocialOptions) => {
    await socialCommand(url, options);
    randomFact();
  });

// ==================== HEADERS COMMAND ====================
program
  .command('headers <url>')
  .description('Inspect HTTP response headers')
  .option('-o, --output <file>', 'Save headers to JSON file')
  .action(async (url: string, options: HeadersOptions) => {
    await headersCommand(url, options);
    randomFact();
  });

// ==================== WORDS COMMAND ====================
program
  .command('words <url>')
  .description('Analyze word frequency on a webpage')
  .option('-o, --output <file>', 'Save analysis to JSON file')
  .option('-n, --top <count>', 'Show top N words', '20')
  .option('-m, --min-length <length>', 'Minimum word length', '3')
  .action(async (url: string, options: any) => {
    const wordsOpts: WordsOptions = {
      output: options.output,
      top: parseInt(options.top, 10),
      minLength: parseInt(options.minLength, 10),
    };
    await wordsCommand(url, wordsOpts);
    randomFact();
  });

// ==================== SCREENSHOT COMMAND ====================
program
  .command('screenshot <url>')
  .description('Take a screenshot of a webpage')
  .option('-o, --output <file>', 'Output file path', './screenshot.png')
  .option('-f, --fullpage', 'Capture full page (scroll)', false)
  .option('-w, --width <px>', 'Viewport width', '1280')
  .option('-h, --height <px>', 'Viewport height', '800')
  .option('--delay <ms>', 'Wait before screenshot (for JS)', '0')
  .option('--dark', 'Enable dark mode preference', false)
  .action(async (url: string, options: any) => {
    const screenshotOpts: ScreenshotOptions = {
      output: options.output,
      fullpage: options.fullpage,
      width: parseInt(options.width, 10),
      height: parseInt(options.height, 10),
      delay: parseInt(options.delay, 10),
      dark: options.dark,
    };
    await screenshotCommand(url, screenshotOpts);
    randomFact();
  });

// ==================== HELP ====================
program
  .command('tools')
  .description('List all available tools with descriptions')
  .action(() => {
    listAllCommands();
    console.log(chalk.dim('\nUse "scrappy explain <tool>" to learn more about any tool!'));
    console.log(chalk.dim('Use "scrappy <tool> --help" for usage options.\n'));
    randomFact();
  });

// Handle unknown commands gracefully
program.on('command:*', (operands) => {
  banner();
  error(`Unknown command: ${operands[0]}`);
  console.log(chalk.dim('\nAvailable commands:'));
  listAllCommands();
  process.exit(1);
});

// Default action (no command)
if (process.argv.length <= 2) {
  banner();
  console.log(chalk.cyan('Welcome to Scrappy! 👋\n'));
  console.log('Scrappy is your friendly neighborhood web scraper.');
  console.log('It can grab images, links, text, emails, and much more!\n');
  console.log(chalk.bold('Quick Start:'));
  console.log(chalk.dim('  scrappy tools          ') + '- See all available tools');
  console.log(chalk.dim('  scrappy explain images ') + '- Learn how the images tool works');
  console.log(chalk.dim('  scrappy images <url>   ') + '- Find all images on a page');
  console.log(chalk.dim('  scrappy links <url>    ') + '- Extract all links');
  console.log(chalk.dim('  scrappy meta <url>     ') + '- Get page metadata & SEO info');
  console.log(chalk.dim('  scrappy <cmd> --help   ') + '- Get help for any command\n');
  randomFact();
} else {
  program.parse();
}
