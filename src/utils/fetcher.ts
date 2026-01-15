import axios from 'axios';
import * as cheerio from 'cheerio';

export interface FetchResult {
  html: string;
  $: ReturnType<typeof cheerio.load>;
  url: string;
  status: number;
  contentType: string;
}

export interface FetchOptions {
  userAgent?: string;
  timeout?: number;
  followRedirects?: boolean;
}

const DEFAULT_USER_AGENT = 'Scrappy/1.0 (The Friendly Web Scraper - https://github.com/scrappy)';

export async function fetchPage(url: string, options: FetchOptions = {}): Promise<FetchResult> {
  const {
    userAgent = DEFAULT_USER_AGENT,
    timeout = 30000,
    followRedirects = true,
  } = options;

  const response = await axios.get(url, {
    headers: {
      'User-Agent': userAgent,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    },
    timeout,
    maxRedirects: followRedirects ? 5 : 0,
    validateStatus: (status) => status < 500,
  });

  const html = response.data;
  const $ = cheerio.load(html);

  return {
    html,
    $,
    url: response.request?.res?.responseUrl || url,
    status: response.status,
    contentType: response.headers['content-type'] || 'text/html',
  };
}

export function resolveUrl(base: string, relative: string): string {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function getBasePath(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return url;
  }
}
