import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEnum,
  IsArray,
  IsObject,
  IsNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PushProvider } from '../../common/enums/notification.enum';

export class SendPushDto {
  @ApiProperty({ description: 'FCM device token or array of tokens' })
  @IsNotEmpty()
  token: string | string[];

  @ApiProperty({ example: 'New message received' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'John sent you a message' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiPropertyOptional({ description: 'Key-value data payload' })
  @IsOptional()
  @IsObject()
  data?: Record<string, string>;

  @ApiPropertyOptional({ enum: PushProvider, default: PushProvider.FCM })
  @IsOptional()
  @IsEnum(PushProvider)
  provider?: PushProvider;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  badge?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sound?: string;

  @ApiPropertyOptional({ description: 'FCM topic (instead of device token)' })
  @IsOptional()
  @IsString()
  topic?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userId?: string;
}
