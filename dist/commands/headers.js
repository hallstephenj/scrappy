import axios from 'axios';
import { success, error, heading, item, spinner, createTable, saveJson } from '../utils/output.js';
import chalk from 'chalk';
export async function headersCommand(url, options) {
    const spin = spinner(`Fetching headers from ${url}`);
    spin.start();
    try {
        const response = await axios.head(url, {
            headers: {
                'User-Agent': 'Scrappy/1.0 (The Friendly Web Scraper)',
            },
            timeout: 30000,
            maxRedirects: 5,
            validateStatus: () => true,
        });
        spin.succeed('Headers received!');
        const headers = response.headers;
        const analysis = {
            url,
            status: response.status,
            statusText: response.statusText,
            headers: {},
            analysis: {
                security: [],
                cookies: [],
            },
        };
        // Normalize headers
        for (const [key, value] of Object.entries(headers)) {
            analysis.headers[key.toLowerCase()] = String(value);
        }
        // Analyze headers
        analysis.analysis.server = analysis.headers['server'];
        analysis.analysis.poweredBy = analysis.headers['x-powered-by'];
        analysis.analysis.contentType = analysis.headers['content-type'];
        analysis.analysis.cors = analysis.headers['access-control-allow-origin'];
        // Caching
        const cacheControl = analysis.headers['cache-control'];
        const expires = analysis.headers['expires'];
        if (cacheControl) {
            analysis.analysis.caching = cacheControl;
        }
        else if (expires) {
            analysis.analysis.caching = `Expires: ${expires}`;
        }
        // Security headers
        const securityHeaders = [
            { header: 'strict-transport-security', name: 'HSTS' },
            { header: 'content-security-policy', name: 'CSP' },
            { header: 'x-content-type-options', name: 'X-Content-Type-Options' },
            { header: 'x-frame-options', name: 'X-Frame-Options' },
            { header: 'x-xss-protection', name: 'X-XSS-Protection' },
            { header: 'referrer-policy', name: 'Referrer-Policy' },
            { header: 'permissions-policy', name: 'Permissions-Policy' },
        ];
        for (const { header, name } of securityHeaders) {
            if (analysis.headers[header]) {
                analysis.analysis.security.push(name);
            }
        }
        // Cookies
        const cookies = analysis.headers['set-cookie'];
        if (cookies) {
            const cookieList = Array.isArray(cookies) ? cookies : [cookies];
            cookieList.forEach(cookie => {
                const name = cookie.split('=')[0];
                const flags = [];
                if (cookie.toLowerCase().includes('httponly'))
                    flags.push('HttpOnly');
                if (cookie.toLowerCase().includes('secure'))
                    flags.push('Secure');
                if (cookie.toLowerCase().includes('samesite'))
                    flags.push('SameSite');
                analysis.analysis.cookies.push(`${name} (${flags.join(', ') || 'no flags'})`);
            });
        }
        // Display results
        heading('Response Info');
        const statusColor = response.status < 300 ? chalk.green : response.status < 400 ? chalk.yellow : chalk.red;
        item(`Status: ${statusColor(response.status)} ${response.statusText}`);
        item(`Final URL: ${chalk.cyan(response.request?.res?.responseUrl || url)}`);
        heading('Server Info');
        item(`Server: ${chalk.white(analysis.analysis.server || chalk.dim('(hidden)'))}`);
        item(`Powered By: ${chalk.white(analysis.analysis.poweredBy || chalk.dim('(hidden)'))}`);
        item(`Content-Type: ${chalk.white(analysis.analysis.contentType || chalk.dim('(unknown)'))}`);
        if (analysis.analysis.cors) {
            item(`CORS: ${chalk.yellow(analysis.analysis.cors)}`);
        }
        heading('Caching');
        item(analysis.analysis.caching || chalk.dim('No caching headers found'));
        heading('Security Headers');
        if (analysis.analysis.security.length > 0) {
            analysis.analysis.security.forEach(h => item(chalk.green('✓ ') + h));
        }
        else {
            item(chalk.yellow('No security headers detected'));
        }
        // Check missing important security headers
        const missingHeaders = securityHeaders
            .filter(h => !analysis.headers[h.header])
            .map(h => h.name);
        if (missingHeaders.length > 0) {
            console.log(chalk.dim('  Missing: ' + missingHeaders.slice(0, 3).join(', ') + (missingHeaders.length > 3 ? '...' : '')));
        }
        if (analysis.analysis.cookies.length > 0) {
            heading('Cookies Set');
            analysis.analysis.cookies.forEach(c => item(c));
        }
        heading('All Headers');
        const table = createTable(['Header', 'Value']);
        for (const [key, value] of Object.entries(analysis.headers).sort()) {
            const displayValue = String(value).length > 60 ? String(value).substring(0, 57) + '...' : String(value);
            table.push([key, displayValue]);
        }
        console.log(table.toString());
        if (options.output) {
            await saveJson(analysis, options.output);
            success(`Saved headers to ${options.output}`);
        }
        success('\nDone!');
    }
    catch (e) {
        spin.fail('Failed to fetch headers');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
