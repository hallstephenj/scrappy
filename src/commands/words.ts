import { fetchPage } from '../utils/fetcher.js';
import { success, error, heading, spinner, count, createTable, saveJson } from '../utils/output.js';
import chalk from 'chalk';

interface WordStats {
  totalWords: number;
  uniqueWords: number;
  avgWordLength: number;
  topWords: Array<{ word: string; count: number; percentage: number }>;
  readingTime: string;
  readabilityScore: number;
}

export interface WordsOptions {
  output?: string;
  top: number;
  minLength: number;
}

// Common stop words to filter out
const stopWords = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
  'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
  'used', 'it', 'its', 'this', 'that', 'these', 'those', 'i', 'you', 'he',
  'she', 'we', 'they', 'what', 'which', 'who', 'whom', 'when', 'where',
  'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
  'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own', 'same',
  'so', 'than', 'too', 'very', 'just', 'also', 'now', 'here', 'there',
  'then', 'if', 'about', 'into', 'through', 'during', 'before', 'after',
  'above', 'below', 'between', 'under', 'again', 'further', 'once', 'any',
  'your', 'our', 'my', 'his', 'her', 'their', 'up', 'down', 'out', 'off',
  'over', 'under', 'again', 'get', 'got', 'make', 'made', 'go', 'going',
  'know', 'think', 'take', 'see', 'come', 'want', 'look', 'use', 'find',
  'give', 'tell', 'work', 'call', 'try', 'ask', 'need', 'feel', 'become',
  'leave', 'put', 'mean', 'keep', 'let', 'begin', 'seem', 'help', 'show',
  'hear', 'play', 'run', 'move', 'live', 'believe', 'hold', 'bring', 'happen',
]);

export async function wordsCommand(url: string, options: WordsOptions): Promise<void> {
  const spin = spinner(`Fetching ${url}`);
  spin.start();

  try {
    const { $ } = await fetchPage(url);
    spin.succeed('Page loaded!');

    // Remove non-content elements
    $('script, style, noscript, nav, footer, header').remove();

    // Get text content
    const text = $('body').text();

    // Extract words
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\s'-]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length >= options.minLength)
      .filter(word => /^[a-z]/.test(word)); // Must start with a letter

    // Count frequencies
    const frequency = new Map<string, number>();
    words.forEach(word => {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    });

    // Filter stop words and sort by frequency
    const sortedWords = [...frequency.entries()]
      .filter(([word]) => !stopWords.has(word))
      .sort((a, b) => b[1] - a[1]);

    // Calculate stats
    const totalWords = words.length;
    const uniqueWords = frequency.size;
    const avgWordLength = words.reduce((sum, w) => sum + w.length, 0) / words.length;
    const wordsPerMinute = 200;
    const readingTimeMinutes = Math.ceil(totalWords / wordsPerMinute);

    // Simple readability score (based on average word length)
    const readabilityScore = Math.max(0, Math.min(100, 100 - (avgWordLength - 4) * 15));

    const topWords = sortedWords.slice(0, options.top).map(([word, wordCount]) => ({
      word,
      count: wordCount,
      percentage: (wordCount / totalWords) * 100,
    }));

    const stats: WordStats = {
      totalWords,
      uniqueWords,
      avgWordLength: Math.round(avgWordLength * 10) / 10,
      topWords,
      readingTime: `${readingTimeMinutes} min`,
      readabilityScore: Math.round(readabilityScore),
    };

    // Display results
    heading('Word Statistics');
    console.log();
    console.log(`  📊 Total words: ${chalk.cyan(count(totalWords))}`);
    console.log(`  📚 Unique words: ${chalk.cyan(count(uniqueWords))}`);
    console.log(`  📏 Avg word length: ${chalk.cyan(avgWordLength.toFixed(1))} characters`);
    console.log(`  ⏱️  Reading time: ${chalk.cyan(stats.readingTime)}`);

    // Readability indicator
    const readColor = stats.readabilityScore >= 70 ? chalk.green :
                      stats.readabilityScore >= 50 ? chalk.yellow : chalk.red;
    console.log(`  📖 Readability: ${readColor(stats.readabilityScore + '%')} ${
      stats.readabilityScore >= 70 ? '(Easy)' :
      stats.readabilityScore >= 50 ? '(Moderate)' : '(Complex)'
    }`);

    heading(`Top ${options.top} Words (excluding common words)`);
    console.log();

    // Visual bar chart
    const maxCount = topWords[0]?.count || 1;
    const maxBarLength = 30;

    topWords.forEach((item, index) => {
      const barLength = Math.round((item.count / maxCount) * maxBarLength);
      const bar = '█'.repeat(barLength) + '░'.repeat(maxBarLength - barLength);
      const rank = String(index + 1).padStart(2, ' ');
      const word = item.word.padEnd(15);
      const countStr = String(item.count).padStart(4);
      const pct = item.percentage.toFixed(1).padStart(5) + '%';

      console.log(`  ${chalk.dim(rank)}. ${chalk.cyan(word)} ${chalk.dim(bar)} ${chalk.yellow(countStr)} ${chalk.dim(pct)}`);
    });

    // Word cloud hint
    console.log(chalk.dim('\n  Tip: The most distinctive words often appear in the middle of the list!'));

    if (options.output) {
      await saveJson(stats, options.output);
      success(`\nSaved word analysis to ${options.output}`);
    }

    success('\nDone!');
  } catch (e) {
    spin.fail('Failed to fetch page');
    error(e instanceof Error ? e.message : 'Unknown error');
  }
}
