import chalk from 'chalk';
import gradient from 'gradient-string';
import figlet from 'figlet';
import Table from 'cli-table3';
import ora from 'ora';
import fs from 'fs/promises';
import path from 'path';

// Fun gradients
const scrappyGradient = gradient(['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3']);
const successGradient = gradient(['#26de81', '#20bf6b']);
const warningGradient = gradient(['#fed330', '#f7b731']);

export function banner(): void {
  const text = figlet.textSync('SCRAPPY', {
    font: 'Standard',
    horizontalLayout: 'default',
  });
  console.log(scrappyGradient(text));
  console.log(chalk.dim('  The Swiss Army Knife of Web Scraping'));
  console.log(chalk.dim('  If it\'s on the web, Scrappy can grab it!\n'));
}

export function success(message: string): void {
  console.log(chalk.green('✓ ') + message);
}

export function error(message: string): void {
  console.log(chalk.red('✗ ') + chalk.red(message));
}

export function warn(message: string): void {
  console.log(chalk.yellow('⚠ ') + chalk.yellow(message));
}

export function info(message: string): void {
  console.log(chalk.blue('ℹ ') + message);
}

export function heading(text: string): void {
  console.log('\n' + chalk.bold.cyan(`◆ ${text}`));
  console.log(chalk.dim('─'.repeat(text.length + 2)));
}

export function subheading(text: string): void {
  console.log(chalk.yellow(`  → ${text}`));
}

export function item(text: string, indent = 2): void {
  console.log(' '.repeat(indent) + chalk.dim('•') + ' ' + text);
}

export function link(url: string): string {
  return chalk.underline.blue(url);
}

export function count(n: number): string {
  return chalk.bold.magenta(n.toString());
}

export function highlight(text: string): string {
  return chalk.bold.yellow(text);
}

export function spinner(text: string) {
  return ora({
    text,
    spinner: 'dots',
    color: 'cyan',
  });
}

export function createTable(headers: string[]): Table.Table {
  return new Table({
    head: headers.map(h => chalk.cyan.bold(h)),
    style: {
      head: [],
      border: ['dim'],
    },
    chars: {
      'top': '─', 'top-mid': '┬', 'top-left': '┌', 'top-right': '┐',
      'bottom': '─', 'bottom-mid': '┴', 'bottom-left': '└', 'bottom-right': '┘',
      'left': '│', 'left-mid': '├', 'mid': '─', 'mid-mid': '┼',
      'right': '│', 'right-mid': '┤', 'middle': '│'
    }
  });
}

export async function saveJson(data: unknown, filepath: string): Promise<void> {
  await fs.mkdir(path.dirname(filepath), { recursive: true });
  await fs.writeFile(filepath, JSON.stringify(data, null, 2));
}

export async function saveCsv(rows: string[][], filepath: string): Promise<void> {
  await fs.mkdir(path.dirname(filepath), { recursive: true });
  const csv = rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
  await fs.writeFile(filepath, csv);
}

export async function saveText(content: string, filepath: string): Promise<void> {
  await fs.mkdir(path.dirname(filepath), { recursive: true });
  await fs.writeFile(filepath, content);
}

// Fun facts shown randomly
const funFacts = [
  "Did you know? The first web scraper was probably a curious grad student in 1993!",
  "Fun fact: Google started as a web scraper called BackRub!",
  "Scrappy tip: Always respect robots.txt - it's like knocking before entering!",
  "Random thought: If data were cookies, Scrappy would have the biggest jar!",
  "Pro tip: Use --help on any command to learn its secrets!",
  "Did you know? The average webpage has grown 100x since 1995!",
  "Scrappy wisdom: The best data is the data you actually needed!",
];

export function randomFact(): void {
  const fact = funFacts[Math.floor(Math.random() * funFacts.length)];
  console.log(chalk.dim('\n💡 ' + fact));
}
