import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IsValidHttpUrl } from '../../utils/url-validator';

export class CreateUrlDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Original URL must be a string' })
  @IsNotEmpty({ message: 'Original URL is required' })
  @MaxLength(2048, { message: 'Original URL must not exceed 2048 characters' })
  @IsValidHttpUrl({ message: 'Invalid URL format. URL must start with http:// or https://' })
  originalUrl: string;
}

export class UrlResponseDto {
  id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  clicks: number;
  isActive: boolean;
  createdAt: Date;
}
