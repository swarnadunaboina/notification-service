import { Injectable, Logger } from '@nestjs/common';
// import { InjectQueue } from '@nestjs/bull';  // commented — Redis/Bull not available
// import { Queue } from 'bull';                // commented — Redis/Bull not available
import { ConfigService } from '@nestjs/config';
import { MongodbApiClient } from '../common/clients/mongodb-api.client';
import { SendNotificationDto } from './dto/send-notification.dto';
import { SendEmailDto } from './dto/send-email.dto';
import { SendSmsDto } from './dto/send-sms.dto';
import { SendPushDto } from './dto/send-push.dto';
import { TemplatesService } from '../templates/templates.service';
// import { NOTIFICATION_QUEUE, NotificationJob } from '../queue/notification.processor'; // commented — Redis not available
import { NotificationChannel } from '../common/enums/notification.enum';
import { SendGridProvider } from '../providers/email/sendgrid.provider';
import { TwilioProvider } from '../providers/sms/twilio.provider';
import { WhatsAppProvider } from '../providers/whatsapp/whatsapp.provider';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    // @InjectQueue(NOTIFICATION_QUEUE)          // commented — Redis/Bull not available
    // private readonly notificationQueue: Queue<NotificationJob>,
    private readonly db: MongodbApiClient,
    private readonly templatesService: TemplatesService,
    private readonly config: ConfigService,
    private readonly sendgrid: SendGridProvider,
    private readonly twilio: TwilioProvider,
    private readonly whatsapp: WhatsAppProvider,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────────
  // Generic send
  // ─────────────────────────────────────────────────────────────────────────────
  async send(dto: SendNotificationDto) {
    let renderedBody = dto.body;
    let renderedSubject = dto.title;
    let renderedHtml: string | undefined;

    if (dto.templateSlug) {
      try {
        const rendered = await this.templatesService.render(dto.templateSlug, dto.templateData || {});
        renderedBody = rendered.text;
        renderedHtml = rendered.html;
        if (rendered.subject) renderedSubject = rendered.subject;
      } catch {
        this.logger.warn(`Template "${dto.templateSlug}" not found, using raw body`);
      }
    }

    const notification = await this.db.createNotification({
      userId: dto.userId,
      channel: dto.channel,
      title: renderedSubject,
      body: renderedBody,
      subject: renderedSubject,
      priority: dto.priority,
      recipientEmail: dto.recipientEmail,
      recipientPhone: dto.recipientPhone,
      recipientDeviceToken: dto.recipientDeviceToken,
      templateData: dto.templateData,
      scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      metadata: dto.metadata,
      status: 'queued',
    });

    const payload = this.buildPayload(dto, renderedBody, renderedSubject, renderedHtml);
    // const delay = dto.scheduledAt                               // commented — Redis/Bull not available
    //   ? Math.max(0, new Date(dto.scheduledAt).getTime() - Date.now())
    //   : 0;
    // await this.notificationQueue.add(
    //   'send',
    //   { notificationId: notification._id, channel: dto.channel, payload },
    //   { delay, priority: this.priorityToNumber(dto.priority) },
    // );

    // Direct dispatch using SendGrid (email) or Twilio (sms)
    this.dispatchDirect(notification._id.toString(), dto.channel, payload).catch(
      (err) => this.logger.error(`Direct dispatch failed: ${err?.message}`),
    );

    return notification;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Email
  // ─────────────────────────────────────────────────────────────────────────────
  async sendEmail(dto: SendEmailDto) {
    let html = dto.html;
    let text = dto.text;
    let subject = dto.subject;

    if (dto.templateSlug) {
      const rendered = await this.templatesService.render(dto.templateSlug, dto.templateData || {});
      text = rendered.text;
      html = rendered.html;
      if (rendered.subject) subject = rendered.subject;
    }

    const notification = await this.db.createNotification({
      userId: dto.userId || 'system',
      channel: NotificationChannel.EMAIL,
      title: subject,
      body: text || subject,
      subject,
      recipientEmail: dto.to,
      status: 'queued',
    });

    // await this.notificationQueue.add('send', {   // commented — Redis/Bull not available
    //   notificationId: notification._id,
    //   channel: NotificationChannel.EMAIL,
    //   payload: {
    //     to: dto.to,
    //     subject,
    //     text,
    //     html,
    //     ...(dto.sendgridTemplateId && { templateId: dto.sendgridTemplateId }),
    //     ...(dto.templateData && { templateData: dto.templateData }),
    //     ...(dto.fromEmail && { from: { email: dto.fromEmail } }),
    //     cc: dto.cc,
    //     bcc: dto.bcc,
    //   },
    //   provider: dto.provider || this.config.get<string>('providers.defaultEmail'),
    // });

    // Direct dispatch via SendGrid
    this.sendgrid.send({
      to: dto.to,
      subject,
      text,
      html,
      ...(dto.sendgridTemplateId && { templateId: dto.sendgridTemplateId }),
      ...(dto.templateData && { templateData: dto.templateData }),
      ...(dto.fromEmail && { from: { email: dto.fromEmail } }),
      cc: dto.cc,
      bcc: dto.bcc,
    }).then((result) => {
      this.logger.log(`Email [SendGrid]: ${result.success ? 'sent' : 'failed'} — ${result.messageId ?? result.error}`);
      this.db.updateNotification(notification._id, {
        status: result.success ? 'sent' : 'failed',
        provider: result.provider,
        providerMessageId: result.messageId,
        providerError: result.error,
        ...(result.success && { sentAt: new Date() }),
      });
    }).catch((err) => this.logger.error(`SendGrid failed: ${err?.message}`));

    return notification;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SMS
  // ─────────────────────────────────────────────────────────────────────────────
  async sendSms(dto: SendSmsDto) {
    let body = dto.body;
    if (dto.templateSlug) {
      const rendered = await this.templatesService.render(dto.templateSlug, dto.templateData || {});
      body = rendered.text;
    }

    const notification = await this.db.createNotification({
      userId: dto.userId || 'system',
      channel: NotificationChannel.SMS,
      title: 'SMS',
      body,
      recipientPhone: dto.to,
      status: 'queued',
    });

    // await this.notificationQueue.add('send', {   // commented — Redis/Bull not available
    //   notificationId: notification._id,
    //   channel: NotificationChannel.SMS,
    //   payload: { to: dto.to, body, mediaUrl: dto.mediaUrl },
    //   provider: dto.provider || this.config.get<string>('providers.defaultSms'),
    // });

    // Direct dispatch via Twilio
    this.twilio.send({ to: dto.to, body, mediaUrl: dto.mediaUrl }).then((result) => {
      this.logger.log(`SMS [Twilio]: ${result.success ? 'sent' : 'failed'} — ${result.messageId ?? result.error}`);
      this.db.updateNotification(notification._id, {
        status: result.success ? 'sent' : 'failed',
        provider: result.provider,
        providerMessageId: result.messageId,
        providerError: result.error,
        ...(result.success && { sentAt: new Date() }),
      });
    }).catch((err) => this.logger.error(`Twilio failed: ${err?.message}`));

    return notification;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Push
  // ─────────────────────────────────────────────────────────────────────────────
  async sendPush(dto: SendPushDto) {
    const notification = await this.db.createNotification({
      userId: dto.userId || 'system',
      channel: NotificationChannel.PUSH,
      title: dto.title,
      body: dto.body,
      recipientDeviceToken: Array.isArray(dto.token) ? dto.token.join(',') : dto.token,
      status: 'queued',
    });

    // await this.notificationQueue.add('send', {   // commented — Redis/Bull not available
    //   notificationId: notification._id,
    //   channel: NotificationChannel.PUSH,
    //   payload: { token: dto.token, title: dto.title, body: dto.body, data: dto.data,
    //              imageUrl: dto.imageUrl, badge: dto.badge, sound: dto.sound, topic: dto.topic },
    // });

    this.logger.warn('Push notifications require FCM credentials — skipped for now');
    return notification;
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Read / query — delegated to mongodb-app via HTTP
  // ─────────────────────────────────────────────────────────────────────────────
  async findByUser(userId: string, page = 1, limit = 20, channel?: string) {
    return this.db.getNotificationsByUser(userId, page, limit, channel);
  }

  async markAsRead(id: string) {
    return this.db.markNotificationRead(id);
  }

  async markAllReadForUser(userId: string) {
    return this.db.markAllReadForUser(userId);
  }

  async getUnreadCount(userId: string) {
    return this.db.getUnreadCount(userId);
  }

  async updateNotificationStatus(id: string, update: Record<string, any>) {
    return this.db.updateNotification(id, update);
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────────────────────────────────────
  private buildPayload(dto: SendNotificationDto, body: string, subject: string, html?: string) {
    switch (dto.channel) {
      case NotificationChannel.EMAIL:
        return { to: dto.recipientEmail, subject, text: body, html, templateData: dto.templateData };
      case NotificationChannel.SMS:
        return { to: dto.recipientPhone, body };
      case NotificationChannel.PUSH:
        return { token: dto.recipientDeviceToken, title: subject, body, data: dto.metadata };
      case NotificationChannel.WHATSAPP:
        return { to: dto.recipientPhone, body };
      case NotificationChannel.IN_APP:
        return { userId: dto.userId, title: subject, body };
      default:
        return {};
    }
  }

  private priorityToNumber(priority?: string): number {
    const map: Record<string, number> = { critical: 1, high: 2, normal: 3, low: 4 };
    return map[priority] || 3;
  }

  // Direct dispatch (SendGrid for email, Twilio for SMS) — no Redis/Bull needed
  private async dispatchDirect(notificationId: string, channel: NotificationChannel, payload: any) {
    if (channel === NotificationChannel.EMAIL) {
      const result = await this.sendgrid.send(payload);
      this.logger.log(`Email [SendGrid]: ${result.success ? 'sent' : 'failed'} — ${result.messageId ?? result.error}`);
      await this.db.updateNotification(notificationId, {
        status: result.success ? 'sent' : 'failed',
        provider: result.provider,
        providerMessageId: result.messageId,
        providerError: result.error,
        ...(result.success && { sentAt: new Date() }),
      });
    } else if (channel === NotificationChannel.SMS) {
      const result = await this.twilio.send(payload);
      this.logger.log(`SMS [Twilio]: ${result.success ? 'sent' : 'failed'} — ${result.messageId ?? result.error}`);
      await this.db.updateNotification(notificationId, {
        status: result.success ? 'sent' : 'failed',
        provider: result.provider,
        providerMessageId: result.messageId,
        providerError: result.error,
        ...(result.success && { sentAt: new Date() }),
      });
    } else if (channel === NotificationChannel.WHATSAPP) {
      const result = await this.whatsapp.send(payload);
      this.logger.log(`WhatsApp [Twilio]: ${result.success ? 'sent' : 'failed'} — ${result.messageId ?? result.error}`);
      await this.db.updateNotification(notificationId, {
        status: result.success ? 'sent' : 'failed',
        provider: result.provider,
        providerMessageId: result.messageId,
        providerError: result.error,
        ...(result.success && { sentAt: new Date() }),
      });
    } else {
      this.logger.warn(`Channel '${channel}' requires additional credentials — skipped`);
    }
  }
}
