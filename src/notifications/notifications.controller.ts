import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { SendNotificationDto } from './dto/send-notification.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { SendSmsDto } from './dto/send-sms.dto';
import { SendPushDto } from './dto/send-push.dto';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller({ path: 'notifications', version: '1' })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  // ── POST /api/v1/notifications/send ─────────────────────────────────────
  @Post('send')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Send a notification via any channel (email/sms/push/in-app/whatsapp)' })
  @ApiResponse({ status: 202, description: 'Notification queued for delivery' })
  send(@Body() dto: SendNotificationDto) {
    return this.notificationsService.send(dto);
  }

  // ── POST /api/v1/notifications/email ────────────────────────────────────
  @Post('email')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Send an email directly (SendGrid or AWS SES)' })
  @ApiResponse({ status: 202, description: 'Email queued' })
  sendEmail(@Body() dto: SendEmailDto) {
    return this.notificationsService.sendEmail(dto);
  }

  // ── POST /api/v1/notifications/sms ──────────────────────────────────────
  @Post('sms')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Send an SMS (Twilio or AWS SNS)' })
  @ApiResponse({ status: 202, description: 'SMS queued' })
  sendSms(@Body() dto: SendSmsDto) {
    return this.notificationsService.sendSms(dto);
  }

  // ── POST /api/v1/notifications/push ─────────────────────────────────────
  @Post('push')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Send a push notification (FCM / APNs)' })
  @ApiResponse({ status: 202, description: 'Push notification queued' })
  sendPush(@Body() dto: SendPushDto) {
    return this.notificationsService.sendPush(dto);
  }

  // ── GET /api/v1/notifications/user/:userId ───────────────────────────────
  @Get('user/:userId')
  @ApiOperation({ summary: 'Get paginated notification history for a user' })
  @ApiParam({ name: 'userId', description: 'User ID from user-auth-service' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'channel', required: false, description: 'Filter by channel' })
  @ApiResponse({ status: 200, description: 'Paginated notification list' })
  getUserNotifications(
    @Param('userId') userId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('channel') channel?: string,
  ) {
    return this.notificationsService.findByUser(userId, page, limit, channel);
  }

  // ── GET /api/v1/notifications/user/:userId/unread-count ─────────────────
  @Get('user/:userId/unread-count')
  @ApiOperation({ summary: 'Get unread notification count for a user' })
  getUnreadCount(@Param('userId') userId: string) {
    return this.notificationsService.getUnreadCount(userId);
  }

  // ── PUT /api/v1/notifications/:id/read ──────────────────────────────────
  @Put(':id/read')
  @ApiOperation({ summary: 'Mark a notification as read' })
  @ApiParam({ name: 'id', description: 'Notification MongoDB ID' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  markAsRead(@Param('id') id: string) {
    return this.notificationsService.markAsRead(id);
  }

  // ── PUT /api/v1/notifications/user/:userId/read-all ─────────────────────
  @Put('user/:userId/read-all')
  @ApiOperation({ summary: 'Mark all notifications for a user as read' })
  markAllRead(@Param('userId') userId: string) {
    return this.notificationsService.markAllReadForUser(userId);
  }
}
