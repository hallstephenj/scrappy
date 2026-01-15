import { fetchPage } from '../utils/fetcher.js';
import { success, error, heading, item, spinner, count, saveJson } from '../utils/output.js';
import chalk from 'chalk';
export async function emailsCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $, html } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const emails = [];
        const seen = new Set();
        const addEmail = (email, context, source) => {
            const normalized = email.toLowerCase().trim();
            if (!seen.has(normalized) && isValidEmail(normalized)) {
                seen.add(normalized);
                emails.push({ email: normalized, context: context.substring(0, 100), source });
            }
        };
        // Standard email regex
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
        // 1. mailto: links
        $('a[href^="mailto:"]').each((_, el) => {
            const href = $(el).attr('href') || '';
            const email = href.replace('mailto:', '').split('?')[0];
            const context = $(el).text().trim() || $(el).closest('p, div, li').text().trim();
            addEmail(email, context, 'mailto');
        });
        // 2. Plain text emails
        const bodyText = $('body').text();
        const plainMatches = bodyText.match(emailRegex) || [];
        plainMatches.forEach(email => {
            // Find context around the email
            const idx = bodyText.indexOf(email);
            const context = bodyText.substring(Math.max(0, idx - 50), Math.min(bodyText.length, idx + 50)).trim();
            addEmail(email, context, 'text');
        });
        // 3. Obfuscated emails (common patterns)
        const obfuscationPatterns = [
            // user [at] domain [dot] com
            /([a-zA-Z0-9._%+-]+)\s*\[\s*at\s*\]\s*([a-zA-Z0-9.-]+)\s*\[\s*dot\s*\]\s*([a-zA-Z]{2,})/gi,
            // user (at) domain (dot) com
            /([a-zA-Z0-9._%+-]+)\s*\(\s*at\s*\)\s*([a-zA-Z0-9.-]+)\s*\(\s*dot\s*\)\s*([a-zA-Z]{2,})/gi,
            // user AT domain DOT com
            /([a-zA-Z0-9._%+-]+)\s+AT\s+([a-zA-Z0-9.-]+)\s+DOT\s+([a-zA-Z]{2,})/g,
            // user at domain dot com (lowercase)
            /([a-zA-Z0-9._%+-]+)\s+at\s+([a-zA-Z0-9.-]+)\s+dot\s+([a-zA-Z]{2,})/gi,
        ];
        obfuscationPatterns.forEach(pattern => {
            let match;
            while ((match = pattern.exec(bodyText)) !== null) {
                const email = `${match[1]}@${match[2]}.${match[3]}`;
                addEmail(email, match[0], 'obfuscated');
            }
        });
        // 4. HTML comments (sometimes emails are hidden there)
        const commentMatches = html.match(/<!--[\s\S]*?-->/g) || [];
        commentMatches.forEach(comment => {
            const matches = comment.match(emailRegex) || [];
            matches.forEach(email => addEmail(email, 'Found in HTML comment', 'obfuscated'));
        });
        // 5. JavaScript strings (common in contact forms)
        const scriptContent = $('script').text();
        const scriptMatches = scriptContent.match(emailRegex) || [];
        scriptMatches.forEach(email => addEmail(email, 'Found in JavaScript', 'obfuscated'));
        heading(`Found ${count(emails.length)} emails`);
        if (emails.length === 0) {
            console.log(chalk.yellow('\n  No email addresses found on this page.'));
            console.log(chalk.dim('  Tip: Try the contact or about page instead!'));
        }
        else {
            // Group by source
            const bySource = {
                mailto: emails.filter(e => e.source === 'mailto'),
                text: emails.filter(e => e.source === 'text'),
                obfuscated: emails.filter(e => e.source === 'obfuscated'),
            };
            if (bySource.mailto.length) {
                console.log(chalk.cyan('\n  📧 From mailto links:'));
                bySource.mailto.forEach(e => item(chalk.green(e.email)));
            }
            if (bySource.text.length) {
                console.log(chalk.cyan('\n  📝 From page text:'));
                bySource.text.forEach(e => item(chalk.green(e.email)));
            }
            if (bySource.obfuscated.length) {
                console.log(chalk.cyan('\n  🔍 Decoded obfuscated:'));
                bySource.obfuscated.forEach(e => item(chalk.green(e.email) + chalk.dim(` (${e.context.substring(0, 30)}...)`)));
            }
            if (options.output) {
                await saveJson(emails, options.output);
                success(`\nSaved ${emails.length} emails to ${options.output}`);
            }
        }
        success('\nDone!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
function isValidEmail(email) {
    // Basic validation
    if (!email || email.length < 5)
        return false;
    if (!email.includes('@') || !email.includes('.'))
        return false;
    // Check for common false positives
    const falsePositives = [
        'example.com', 'test.com', 'domain.com', 'email.com',
        'yourname', 'youremail', 'user@', '@domain',
        'placeholder', 'sample',
    ];
    for (const fp of falsePositives) {
        if (email.includes(fp))
            return false;
    }
    // Check TLD is reasonable
    const tld = email.split('.').pop() || '';
    if (tld.length < 2 || tld.length > 10)
        return false;
    return true;
}
