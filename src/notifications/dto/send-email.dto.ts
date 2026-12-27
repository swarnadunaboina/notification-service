import {
  IsString,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  IsArray,
  IsObject,
  IsEnum,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmailProvider } from '../../common/enums/notification.enum';

export class SendEmailDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  to: string;

  @ApiProperty({ example: 'Welcome to Servora!' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiPropertyOptional({ description: 'Plain-text fallback' })
  @IsOptional()
  @IsString()
  text?: string;

  @ApiPropertyOptional({ description: 'HTML body (mutually exclusive with templateSlug)' })
  @IsOptional()
  @IsString()
  html?: string;

  @ApiPropertyOptional({ description: 'Template slug (uses template engine)' })
  @IsOptional()
  @IsString()
  templateSlug?: string;

  @ApiPropertyOptional({ description: 'SendGrid dynamic template ID' })
  @IsOptional()
  @IsString()
  sendgridTemplateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  templateData?: Record<string, any>;

  @ApiPropertyOptional({ enum: EmailProvider, default: EmailProvider.SENDGRID })
  @IsOptional()
  @IsEnum(EmailProvider)
  provider?: EmailProvider;

  @ApiPropertyOptional({ example: 'noreply@servora.com' })
  @IsOptional()
  @IsEmail()
  fromEmail?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  cc?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  bcc?: string[];

  @ApiPropertyOptional({ description: 'User ID to associate with this notification' })
  @IsOptional()
  @IsString()
  userId?: string;
}
