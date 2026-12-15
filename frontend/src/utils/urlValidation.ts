import { API_BASE_URL } from '../services/api';

const MAX_URL_LENGTH = 2048;

const KNOWN_SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'j.mp',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'v.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'bl.ink',
  's.id',
  'clck.ru',
  'short.io',
  'soo.gd',
  'bit.do',
  't.ly',
  'dub.sh',
  'shrtco.de',
  'tiny.one',
  'adf.ly',
  'shorte.st',
  'trib.al',
  'mcaf.ee',
  'x.co',
  'qr.ae',
  'po.st',
  'u.to',
]);

function isValidHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (!lower || lower.startsWith('.') || lower.endsWith('.') || lower.includes('..')) {
    return false;
  }

  if (lower === 'localhost') {
    return true;
  }

  // IPv6 literal in URL.hostname comes bracketed
  if (lower.startsWith('[') && lower.endsWith(']')) {
    return true;
  }

  // IPv4 address
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (ipv4Match) {
    return ipv4Match.slice(1).every((octet) => Number(octet) >= 0 && Number(octet) <= 255);
  }

  const labels = lower.split('.');
  if (labels.length < 2) {
    return false;
  }

  const tld = labels[labels.length - 1];
  const validTld = /^[a-z]{2,}$/i.test(tld) || /^xn--[a-z0-9]+$/i.test(tld);
  if (!validTld) {
    return false;
  }

  return labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

function normalizeUrlForComparison(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.origin.toLowerCase()}${parsed.pathname.replace(/\/+$/, '')}`;
  } catch {
    return url.trim().replace(/\/+$/, '');
  }
}

function isSameShortenerHost(parsedInput: URL, baseUrl: string): boolean {
  try {
    const parsedBase = new URL(baseUrl);
    const inputHost = parsedInput.host.toLowerCase();
    const baseHost = parsedBase.host.toLowerCase();

    const isLoopbackPair =
      ((parsedInput.hostname.toLowerCase() === 'localhost' &&
        parsedBase.hostname.toLowerCase() === '127.0.0.1') ||
        (parsedInput.hostname.toLowerCase() === '127.0.0.1' &&
          parsedBase.hostname.toLowerCase() === 'localhost')) &&
      parsedInput.port === parsedBase.port;

    return inputHost === baseHost || isLoopbackPair;
  } catch {
    return false;
  }
}

/**
 * Validates a URL input and checks whether it is already a shortened link.
 * Returns an error message string if invalid, or null if valid.
 */
export function validateUrlInput(
  rawUrl: string,
  existingShortUrls: string[] = [],
  apiBaseUrl: string = API_BASE_URL,
): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return 'Original URL is required.';
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return 'Original URL must not exceed 2048 characters.';
  }

  if (/\s/.test(trimmed)) {
    return 'Invalid URL format. URL must not contain spaces.';
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return 'Invalid URL format. URL must start with http:// or https://';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'Invalid URL format. Only http:// and https:// URLs are allowed.';
  }

  if (!isValidHostname(parsed.hostname)) {
    return 'Invalid URL format. Please enter a valid domain name.';
  }

  const hostname = parsed.hostname.toLowerCase();
  for (const domain of KNOWN_SHORTENER_DOMAINS) {
    if (hostname === domain || hostname.endsWith(`.${domain}`)) {
      return 'Cannot shorten an already shortened URL.';
    }
  }

  if (isSameShortenerHost(parsed, apiBaseUrl)) {
    return 'Cannot shorten an already shortened URL.';
  }

  const normalizedInput = normalizeUrlForComparison(trimmed);
  const matchesExistingShortUrl = existingShortUrls.some(
    (shortUrl) => normalizeUrlForComparison(shortUrl) === normalizedInput,
  );
  if (matchesExistingShortUrl) {
    return 'Cannot shorten an already shortened URL.';
  }

  return null;
}
