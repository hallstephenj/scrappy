import chalk from 'chalk';
export const explainers = {
    images: {
        title: '🖼️  Image Grabber',
        eli10: `Imagine you're looking at a webpage full of cool pictures - cats, memes, whatever!
This tool is like having a magic net that catches ALL those pictures and saves them
to your computer. It looks through the entire page, finds every single image (even
the sneaky ones hiding in the background!), and downloads them all into a folder.`,
        usage: 'scrappy images <url> [options]',
        example: 'scrappy images https://example.com/gallery --output ./my-images',
        funFact: 'The average webpage has 40-60 images! Most are tiny icons you never notice.',
    },
    links: {
        title: '🔗 Link Hunter',
        eli10: `You know how websites have those blue clickable words that take you to other pages?
This tool is like a treasure hunter that finds ALL of them! It can also filter them -
like only finding links that go to PDFs, or only links within the same website.
Super useful when you want to explore what a site connects to!`,
        usage: 'scrappy links <url> [options]',
        example: 'scrappy links https://example.com --filter "*.pdf" --same-domain',
        funFact: 'Wikipedia has over 1 billion internal links between articles!',
    },
    text: {
        title: '📝 Text Extractor',
        eli10: `Websites are full of text mixed up with ads, menus, buttons and other junk.
This tool is like a super-smart highlighter that grabs ONLY the actual content -
the stuff you actually want to read. It strips away all the website nonsense
and gives you clean, readable text you can save or analyze!`,
        usage: 'scrappy text <url> [options]',
        example: 'scrappy text https://example.com/article --output article.txt',
        funFact: 'The longest Wikipedia article has over 700,000 characters!',
    },
    emails: {
        title: '📧 Email Finder',
        eli10: `Sometimes you need to find contact emails on a website, but they're scattered
everywhere or hidden in weird formats. This tool is like a metal detector for
email addresses - it scans the whole page and finds them all, even if they're
written funny like "bob [at] example [dot] com" to avoid spam bots!`,
        usage: 'scrappy emails <url>',
        example: 'scrappy emails https://example.com/contact',
        funFact: 'The @ symbol in emails was chosen because it was rarely used in names!',
    },
    meta: {
        title: '🏷️  Meta Inspector',
        eli10: `Every webpage has hidden information that you don't normally see - like a
secret ID card! This includes the page title, description, keywords, and special
codes for social media. This tool reveals ALL that hidden metadata, which is
super useful for understanding how websites want to be found and shared!`,
        usage: 'scrappy meta <url>',
        example: 'scrappy meta https://example.com',
        funFact: 'Search engines use meta descriptions in about 37% of search results!',
    },
    files: {
        title: '📁 File Finder',
        eli10: `Websites often link to downloadable files - PDFs, docs, spreadsheets, videos.
This tool is like a file radar that scans a page and finds ALL downloadable
files of the types you want. Looking for all the PDFs on a page? All the
spreadsheets? Scrappy will find them and optionally download them all!`,
        usage: 'scrappy files <url> [options]',
        example: 'scrappy files https://example.com --types pdf,xlsx --download',
        funFact: 'PDF stands for Portable Document Format, created by Adobe in 1993!',
    },
    screenshot: {
        title: '📸 Screenshot Snapper',
        eli10: `Sometimes you just want a picture of what a website looks like. This tool
opens up a real (invisible) web browser, loads the page, waits for everything
to appear, and then takes a perfect screenshot! You can even capture the
ENTIRE page, not just what fits on your screen - scroll and all!`,
        usage: 'scrappy screenshot <url> [options]',
        example: 'scrappy screenshot https://example.com --fullpage --output snap.png',
        funFact: 'The first website screenshot was probably from 1992 at CERN!',
    },
    tables: {
        title: '📊 Table Extractor',
        eli10: `Websites often have data organized in tables - like price lists, schedules,
or sports stats. This tool finds those tables and converts them into proper
spreadsheet formats (CSV or JSON) that you can open in Excel or Google Sheets.
No more copying and pasting row by row - grab the whole table at once!`,
        usage: 'scrappy tables <url> [options]',
        example: 'scrappy tables https://example.com/prices --format csv --output data.csv',
        funFact: 'The largest HTML table ever had over 50,000 rows!',
    },
    social: {
        title: '👥 Social Finder',
        eli10: `Most websites link to their social media - Twitter/X, Instagram, LinkedIn, etc.
This tool hunts down ALL those social media links on a page. Great for finding
all the ways to follow a company or person, or for research on what platforms
someone uses. It knows about 20+ different social networks!`,
        usage: 'scrappy social <url>',
        example: 'scrappy social https://example.com',
        funFact: 'There are over 200 social media platforms worldwide!',
    },
    archive: {
        title: '💾 Page Archiver',
        eli10: `Ever wanted to save a webpage so you can look at it later, even if the
internet is off or the page disappears? This tool downloads the whole page -
the HTML, images, styles, everything - and bundles it up so you can open it
anytime. It's like taking a complete snapshot of a website!`,
        usage: 'scrappy archive <url> [options]',
        example: 'scrappy archive https://example.com/article --output archive/',
        funFact: 'The Wayback Machine has archived over 700 billion web pages since 1996!',
    },
    diff: {
        title: '🔍 Page Differ',
        eli10: `Want to know what changed between two versions of a page? This tool compares
them and highlights the differences - like track changes in Word! You can
compare a current page to a saved version, or compare two different URLs.
Perfect for monitoring when websites update their content!`,
        usage: 'scrappy diff <url1> <url2>',
        example: 'scrappy diff https://example.com saved-version.html',
        funFact: 'Some news sites change headlines 5+ times after publishing!',
    },
    sitemap: {
        title: '🗺️  Site Mapper',
        eli10: `This tool crawls through a website like an explorer, following links from
page to page, and builds a complete map of every page it finds. It shows
how pages connect to each other and can find hidden pages. Think of it
as drawing a treasure map of an entire website!`,
        usage: 'scrappy sitemap <url> [options]',
        example: 'scrappy sitemap https://example.com --depth 3 --output map.json',
        funFact: 'The largest websites have billions of indexed pages!',
    },
    robots: {
        title: '🤖 Robots.txt Reader',
        eli10: `Every website has a special file called robots.txt that tells web crawlers
(like Google, or Scrappy!) what they're allowed to look at. It's like the
house rules for visiting a website. This tool reads and explains those
rules so you know what's fair game and what's off-limits!`,
        usage: 'scrappy robots <url>',
        example: 'scrappy robots https://example.com',
        funFact: 'The robots.txt standard was created in 1994 and never formally standardized!',
    },
    headers: {
        title: '📋 Header Inspector',
        eli10: `When your browser talks to a website, they exchange secret messages called
headers - things like "what browser are you?" and "here's a cookie!" This
tool reveals all those hidden messages, which can tell you a lot about
what technology a website uses and how it's configured!`,
        usage: 'scrappy headers <url>',
        example: 'scrappy headers https://example.com',
        funFact: 'HTTP headers were designed in 1991 and are still used the same way today!',
    },
    broken: {
        title: '🔨 Broken Link Finder',
        eli10: `Nothing is more annoying than clicking a link and getting a 404 error!
This tool checks ALL the links on a page to find the broken ones. It's
like a health checkup for a website. Great for webmasters who want to
fix their broken links, or for finding where websites have gaps!`,
        usage: 'scrappy broken <url>',
        example: 'scrappy broken https://example.com/page',
        funFact: 'Studies show 6-10% of links on the web are broken!',
    },
    words: {
        title: '📚 Word Analyzer',
        eli10: `Ever wondered what words appear most on a webpage? This tool counts every
word and tells you which ones show up the most. It's like making a word
cloud, but with exact numbers! Super useful for understanding what a
page is really about, or for SEO research.`,
        usage: 'scrappy words <url> [options]',
        example: 'scrappy words https://example.com --top 20',
        funFact: 'The most common word in English is "the" - it appears in 7% of all text!',
    },
    outline: {
        title: '📑 Outline Generator',
        eli10: `Articles and pages have headings (the big bold titles and subtitles) that
organize the content. This tool extracts all those headings and shows you
the document's structure - like a table of contents! Great for quickly
understanding what a long page covers without reading the whole thing.`,
        usage: 'scrappy outline <url>',
        example: 'scrappy outline https://example.com/article',
        funFact: 'Proper heading structure improves accessibility and SEO!',
    },
    feeds: {
        title: '📡 Feed Finder',
        eli10: `Many websites have RSS or Atom feeds - special files that let you subscribe
to updates like a magazine subscription. This tool hunts down all the feeds
a website offers. Great for finding ways to follow blogs, news sites, or
podcasts in your favorite feed reader!`,
        usage: 'scrappy feeds <url>',
        example: 'scrappy feeds https://example.com',
        funFact: 'RSS was created in 1999 and stands for Really Simple Syndication!',
    },
    scripts: {
        title: '⚙️  Script Detector',
        eli10: `Websites run lots of invisible programs called scripts - for tracking,
ads, animations, and more. This tool identifies all the scripts on a page
and what they might be doing. It can spot analytics trackers, ad networks,
and other interesting code running behind the scenes!`,
        usage: 'scrappy scripts <url>',
        example: 'scrappy scripts https://example.com',
        funFact: 'The average webpage loads 20+ different scripts!',
    },
    compare: {
        title: '⚖️  Tech Comparer',
        eli10: `Want to know what technology different websites use? This tool analyzes
multiple sites and compares them side by side - what CMS they use, what
analytics, what frameworks. Great for competitive research or just
satisfying your curiosity about how sites are built!`,
        usage: 'scrappy compare <url1> <url2> ...',
        example: 'scrappy compare https://site1.com https://site2.com https://site3.com',
        funFact: 'WordPress powers about 40% of all websites!',
    },
};
export function showExplainer(command) {
    const exp = explainers[command];
    if (!exp) {
        console.log(chalk.red(`No explanation found for "${command}"`));
        console.log(chalk.dim('Available commands: ' + Object.keys(explainers).join(', ')));
        return;
    }
    console.log('\n' + chalk.bold.cyan(exp.title) + '\n');
    console.log(chalk.bold('📖 Explain Like I\'m 10:'));
    console.log(chalk.white(exp.eli10));
    console.log('\n' + chalk.bold('💻 Usage:'));
    console.log(chalk.green('  ' + exp.usage));
    console.log('\n' + chalk.bold('📝 Example:'));
    console.log(chalk.yellow('  ' + exp.example));
    if (exp.funFact) {
        console.log('\n' + chalk.bold('🎲 Fun Fact:'));
        console.log(chalk.magenta('  ' + exp.funFact));
    }
    console.log();
}
export function listAllCommands() {
    console.log(chalk.bold.cyan('\n🧰 Scrappy\'s Toolbox\n'));
    console.log(chalk.dim('Use "scrappy explain <command>" to learn more about any tool!\n'));
    for (const [cmd, exp] of Object.entries(explainers)) {
        console.log(chalk.green(`  ${cmd.padEnd(12)}`), chalk.dim('-'), exp.title.split(' ').slice(1).join(' '));
    }
    console.log();
}
