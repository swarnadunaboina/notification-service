import {
  IsString,
  IsOptional,
  IsEnum,
  IsNotEmpty,
  IsArray,
  IsObject,
  IsBoolean,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NotificationChannel, TemplateCategory } from '../../common/enums/notification.enum';

export class CreateTemplateDto {
  @ApiProperty({ example: 'welcome-email', description: 'URL-safe unique slug' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must be lowercase kebab-case, e.g. welcome-email',
  })
  slug: string;

  @ApiProperty({ example: 'Welcome Email' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: NotificationChannel })
  @IsEnum(NotificationChannel)
  channel: NotificationChannel;

  @ApiPropertyOptional({ enum: TemplateCategory, default: TemplateCategory.TRANSACTIONAL })
  @IsOptional()
  @IsEnum(TemplateCategory)
  category?: TemplateCategory;

  @ApiPropertyOptional({ example: 'Welcome to {{appName}}!' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiProperty({
    example: 'Hello {{firstName}}, welcome to Servora!',
    description: 'Handlebars template for plain text / SMS body',
  })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiPropertyOptional({ description: 'Handlebars HTML template for emails' })
  @IsOptional()
  @IsString()
  htmlBody?: string;

  @ApiPropertyOptional({
    example: ['firstName', 'appName'],
    description: 'List of variables used in the template',
  })
  @IsOptional()
  @IsArray()
  variables?: string[];

  @ApiPropertyOptional({ default: 'en' })
  @IsOptional()
  @IsString()
  locale?: string;

  @ApiPropertyOptional({ description: 'SendGrid external template ID' })
  @IsOptional()
  @IsString()
  sendgridTemplateId?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdateTemplateDto extends CreateTemplateDto {}
