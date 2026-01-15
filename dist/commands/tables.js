import { fetchPage } from '../utils/fetcher.js';
import { success, error, heading, info, spinner, count, createTable, saveJson, saveCsv } from '../utils/output.js';
import chalk from 'chalk';
export async function tablesCommand(url, options) {
    const spin = spinner(`Fetching ${url}`);
    spin.start();
    try {
        const { $ } = await fetchPage(url);
        spin.succeed('Page loaded!');
        const tables = [];
        $('table').each((tableIndex, tableEl) => {
            const tableData = {
                headers: [],
                rows: [],
            };
            // Get caption if exists
            const caption = $(tableEl).find('caption').text().trim();
            if (caption)
                tableData.caption = caption;
            // Get headers from <thead> or first <tr>
            const thead = $(tableEl).find('thead tr').first();
            if (thead.length) {
                thead.find('th, td').each((_, cell) => {
                    tableData.headers.push($(cell).text().trim().replace(/\s+/g, ' '));
                });
            }
            else {
                // Try first row as header
                const firstRow = $(tableEl).find('tr').first();
                if (firstRow.find('th').length > 0) {
                    firstRow.find('th').each((_, cell) => {
                        tableData.headers.push($(cell).text().trim().replace(/\s+/g, ' '));
                    });
                }
            }
            // Get data rows
            const rows = $(tableEl).find('tbody tr, tr').toArray();
            const startIdx = tableData.headers.length > 0 && !$(tableEl).find('thead').length ? 1 : 0;
            for (let i = startIdx; i < rows.length; i++) {
                const row = rows[i];
                const rowData = [];
                $(row).find('td, th').each((_, cell) => {
                    rowData.push($(cell).text().trim().replace(/\s+/g, ' '));
                });
                if (rowData.length > 0 && rowData.some(cell => cell.length > 0)) {
                    tableData.rows.push(rowData);
                }
            }
            // Only add tables with actual data
            if (tableData.rows.length > 0) {
                tables.push(tableData);
            }
        });
        heading(`Found ${count(tables.length)} tables`);
        if (tables.length === 0) {
            console.log(chalk.yellow('\n  No tables found on this page.'));
            success('\nDone!');
            return;
        }
        // Show table summaries
        tables.forEach((table, i) => {
            const colCount = Math.max(table.headers.length, table.rows[0]?.length || 0);
            info(`Table ${i + 1}: ${table.rows.length} rows × ${colCount} columns${table.caption ? ` - "${table.caption}"` : ''}`);
            // Show preview of headers
            if (table.headers.length > 0) {
                const headerPreview = table.headers.slice(0, 4).join(', ');
                console.log(chalk.dim(`    Columns: ${headerPreview}${table.headers.length > 4 ? '...' : ''}`));
            }
        });
        // If specific table requested
        if (options.table !== undefined) {
            const tableIndex = options.table - 1;
            if (tableIndex < 0 || tableIndex >= tables.length) {
                error(`Table ${options.table} does not exist. Found ${tables.length} tables.`);
                return;
            }
            const selectedTable = tables[tableIndex];
            console.log(chalk.cyan(`\n📊 Table ${options.table}${selectedTable.caption ? `: ${selectedTable.caption}` : ''}\n`));
            // Display table
            const displayTable = createTable(selectedTable.headers.length > 0 ? selectedTable.headers : []);
            const rowsToShow = selectedTable.rows.slice(0, 20);
            rowsToShow.forEach(row => displayTable.push(row.map(cell => cell.length > 50 ? cell.substring(0, 47) + '...' : cell)));
            console.log(displayTable.toString());
            if (selectedTable.rows.length > 20) {
                info(`Showing 20 of ${selectedTable.rows.length} rows`);
            }
            if (options.output) {
                if (options.format === 'json') {
                    await saveJson(selectedTable, options.output);
                }
                else {
                    const csvRows = selectedTable.headers.length > 0
                        ? [selectedTable.headers, ...selectedTable.rows]
                        : selectedTable.rows;
                    await saveCsv(csvRows, options.output);
                }
                success(`Saved table ${options.table} to ${options.output}`);
            }
        }
        else if (options.output) {
            // Save all tables
            if (options.format === 'json') {
                await saveJson(tables, options.output);
                success(`Saved ${tables.length} tables to ${options.output}`);
            }
            else {
                // For CSV, create separate files or combined
                if (tables.length === 1) {
                    const table = tables[0];
                    const csvRows = table.headers.length > 0
                        ? [table.headers, ...table.rows]
                        : table.rows;
                    await saveCsv(csvRows, options.output);
                }
                else {
                    // Save as JSON with note
                    await saveJson(tables, options.output.replace('.csv', '.json'));
                    info(`Multiple tables found - saved as JSON instead`);
                }
                success(`Saved to ${options.output}`);
            }
        }
        else {
            info('\nUse --table <number> to view a specific table');
            info('Use --output <file> to save tables');
        }
        success('\nDone!');
    }
    catch (e) {
        spin.fail('Failed to fetch page');
        error(e instanceof Error ? e.message : 'Unknown error');
    }
}
