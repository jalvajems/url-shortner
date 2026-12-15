import {
  isURL,
  registerDecorator,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

const MAX_URL_LENGTH = 2048;

const BASE_URL_VALIDATION_OPTIONS = {
  protocols: ['http', 'https'],
  require_protocol: true,
  require_valid_protocol: true,
};

export const KNOWN_SHORTENER_DOMAINS: ReadonlySet<string> = new Set([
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

/**
 * Validates that a value is a well-formed http:// or https:// URL.
 * Allows localhost (with or without port) for local development while requiring
 * a valid TLD or IP address for all other hostnames.
 */
export function isValidHttpUrl(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    return false;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return false;
  }

  if (!parsed.hostname) {
    return false;
  }

  const isLocalhost = parsed.hostname.toLowerCase() === 'localhost';
  return isURL(trimmed, {
    ...BASE_URL_VALIDATION_OPTIONS,
    require_tld: !isLocalhost,
  });
}

/**
 * Checks whether the URL belongs to a known third-party URL shortener domain.
 */
export function isKnownShortenerUrl(url: string): boolean {
  try {
    const hostname = new URL(url).hostname.toLowerCase();
    for (const domain of KNOWN_SHORTENER_DOMAINS) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return true;
      }
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Checks whether the URL points to this application's own shortener base URL.
 */
export function isOwnShortenerUrl(url: string, baseUrl: string): boolean {
  try {
    const parsedInput = new URL(url);
    const parsedBase = new URL(baseUrl);

    const inputHost = parsedInput.host.toLowerCase();
    const baseHost = parsedBase.host.toLowerCase();

    const isLocalLoopbackPair =
      ((parsedInput.hostname.toLowerCase() === 'localhost' &&
        parsedBase.hostname.toLowerCase() === '127.0.0.1') ||
        (parsedInput.hostname.toLowerCase() === '127.0.0.1' &&
          parsedBase.hostname.toLowerCase() === 'localhost')) &&
      parsedInput.port === parsedBase.port;

    if (inputHost !== baseHost && !isLocalLoopbackPair) {
      return false;
    }

    const normalizedBasePath = parsedBase.pathname.replace(/\/+$/, '');
    if (!normalizedBasePath) {
      return true;
    }

    const normalizedInputPath = parsedInput.pathname.replace(/\/+$/, '');
    return (
      normalizedInputPath === normalizedBasePath ||
      normalizedInputPath.startsWith(`${normalizedBasePath}/`)
    );
  } catch {
    return false;
  }
}

/**
 * Normalizes a URL's origin and pathname (without trailing slash, query, or hash)
 * for comparing against stored shortUrl values.
 */
export function normalizeShortUrlForLookup(url: string): string {
  try {
    const parsed = new URL(url);
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return `${parsed.origin.toLowerCase()}${cleanPath}`;
  } catch {
    return url.trim().replace(/\/+$/, '');
  }
}

@ValidatorConstraint({ name: 'isValidHttpUrl', async: false })
export class IsValidHttpUrlConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return isValidHttpUrl(value);
  }

  defaultMessage(): string {
    return 'Invalid URL format. URL must start with http:// or https://';
  }
}

export function IsValidHttpUrl(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsValidHttpUrlConstraint,
    });
  };
}
