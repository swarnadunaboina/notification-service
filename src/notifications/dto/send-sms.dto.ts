import { IsString, IsOptional, IsNotEmpty, IsEnum, IsArray, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SmsProvider } from '../../common/enums/notification.enum';

export class SendSmsDto {
  @ApiProperty({ example: '+14155552671', description: 'Recipient in E.164 format' })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({ example: 'Your OTP is 123456' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiPropertyOptional({ enum: SmsProvider, default: SmsProvider.TWILIO })
  @IsOptional()
  @IsEnum(SmsProvider)
  provider?: SmsProvider;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  mediaUrl?: string[];

  @ApiPropertyOptional({ description: 'Template slug for body rendering' })
  @IsOptional()
  @IsString()
  templateSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  templateData?: Record<string, any>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userId?: string;
}
