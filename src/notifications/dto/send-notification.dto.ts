import {
  IsString,
  IsEnum,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsArray,
  IsObject,
  IsDateString,
  IsPhoneNumber,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  NotificationChannel,
  NotificationPriority,
  EmailProvider,
  SmsProvider,
  PushProvider,
} from '../../common/enums/notification.enum';

export class SendNotificationDto {
  @ApiProperty({ description: 'Target user ID from user-auth-service' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ enum: NotificationChannel })
  @IsEnum(NotificationChannel)
  channel: NotificationChannel;

  @ApiProperty({ description: 'Notification title or subject' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Notification body / message content' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiPropertyOptional({ enum: NotificationPriority, default: NotificationPriority.NORMAL })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority = NotificationPriority.NORMAL;

  @ApiPropertyOptional({ description: 'Recipient email address' })
  @IsOptional()
  @IsEmail()
  recipientEmail?: string;

  @ApiPropertyOptional({ description: 'Recipient phone number in E.164 format' })
  @IsOptional()
  @IsString()
  recipientPhone?: string;

  @ApiPropertyOptional({ description: 'FCM device token for push notifications' })
  @IsOptional()
  @IsString()
  recipientDeviceToken?: string;

  @ApiPropertyOptional({ description: 'Template slug to use for rendering' })
  @IsOptional()
  @IsString()
  templateSlug?: string;

  @ApiPropertyOptional({ description: 'Data injected into the Handlebars template' })
  @IsOptional()
  @IsObject()
  templateData?: Record<string, any>;

  @ApiPropertyOptional({ description: 'Schedule the notification for a future ISO date-time' })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}
