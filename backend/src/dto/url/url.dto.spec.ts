import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUrlDto } from './url.dto';

describe('CreateUrlDto', () => {
  const validateDto = async (payload: Record<string, unknown>) => {
    const instance = plainToInstance(CreateUrlDto, payload);
    return { instance, errors: await validate(instance) };
  };

  it('should accept and trim a valid https URL', async () => {
    const { instance, errors } = await validateDto({
      originalUrl: '  https://example.com/path?foo=bar  ',
    });

    expect(errors).toHaveLength(0);
    expect(instance.originalUrl).toBe('https://example.com/path?foo=bar');
  });

  it('should accept http://localhost URLs so service can handle shortener domain checks', async () => {
    const { errors } = await validateDto({
      originalUrl: 'http://localhost:4000/a7K92x',
    });

    expect(errors).toHaveLength(0);
  });

  it('should reject URLs missing http:// or https:// protocol', async () => {
    const { errors } = await validateDto({ originalUrl: 'example.com' });

    expect(errors.length).toBeGreaterThan(0);
  });

  it('should reject non-http protocols like ftp://', async () => {
    const { errors } = await validateDto({ originalUrl: 'ftp://example.com/file' });

    expect(errors.length).toBeGreaterThan(0);
  });

  it('should reject empty or whitespace-only URLs', async () => {
    const { errors } = await validateDto({ originalUrl: '   ' });

    expect(errors.length).toBeGreaterThan(0);
  });

  it('should reject single-label hostnames without TLD', async () => {
    const { errors } = await validateDto({ originalUrl: 'https://invalidhost' });

    expect(errors.length).toBeGreaterThan(0);
  });
});
