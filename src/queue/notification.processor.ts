import { Processor, Process, OnQueueFailed, OnQueueCompleted } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { ConfigService } from '@nestjs/config';
import { SendGridProvider } from '../providers/email/sendgrid.provider';
import { SesProvider } from '../providers/email/ses.provider';
import { TwilioProvider } from '../providers/sms/twilio.provider';
import { SnsProvider } from '../providers/sms/sns.provider';
import { FcmProvider } from '../providers/push/fcm.provider';
import { WhatsAppProvider } from '../providers/whatsapp/whatsapp.provider';
import { MongodbApiClient } from '../common/clients/mongodb-api.client';
import {
  NotificationChannel,
  EmailProvider,
  SmsProvider as SmsProviderEnum,
} from '../common/enums/notification.enum';

export const NOTIFICATION_QUEUE = 'notification-queue';

export interface NotificationJob {
  notificationId: string;
  channel: NotificationChannel;
  payload: any;
  provider?: string;
}

@Processor(NOTIFICATION_QUEUE)
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(
    private readonly db: MongodbApiClient,
    private readonly sendgrid: SendGridProvider,
    private readonly ses: SesProvider,
    private readonly twilio: TwilioProvider,
    private readonly sns: SnsProvider,
    private readonly fcm: FcmProvider,
    private readonly whatsapp: WhatsAppProvider,
    private readonly config: ConfigService,
  ) {}

  @Process('send')
  async handleSend(job: Job<NotificationJob>) {
    const { notificationId, channel, payload, provider } = job.data;

    this.logger.log(`Processing notification ${notificationId} via ${channel}`);

    let result: { success: boolean; provider: string; messageId?: string; error?: string; timestamp: Date };

    switch (channel) {
      case NotificationChannel.EMAIL:
        const emailProvider = provider || this.config.get<string>('providers.defaultEmail');
        result =
          emailProvider === EmailProvider.SES
            ? await this.ses.send(payload)
            : await this.sendgrid.send(payload);
        break;

      case NotificationChannel.SMS:
        const smsProvider = provider || this.config.get<string>('providers.defaultSms');
        result =
          smsProvider === SmsProviderEnum.SNS
            ? await this.sns.send(payload)
            : await this.twilio.send(payload);
        break;

      case NotificationChannel.PUSH:
        result = await this.fcm.send(payload);
        break;

      case NotificationChannel.WHATSAPP:
        result = await this.whatsapp.send(payload);
        break;

      case NotificationChannel.IN_APP:
        result = { success: true, provider: 'in-app', timestamp: new Date() };
        break;

      default:
        result = { success: false, provider: 'unknown', error: `Unknown channel: ${channel}`, timestamp: new Date() };
    }

    await this.db.updateNotification(notificationId, {
      status: result.success ? 'sent' : 'failed',
      provider: result.provider,
      providerMessageId: result.messageId,
      providerError: result.error,
      ...(result.success && { sentAt: new Date() }),
    });

    if (!result.success) {
      throw new Error(result.error || 'Notification delivery failed');
    }

    return result;
  }

  @OnQueueCompleted()
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} completed successfully`);
  }

  @OnQueueFailed()
  async onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed (attempt ${job.attemptsMade}): ${error.message}`);

    if (job.attemptsMade >= job.opts.attempts) {
      await this.db.updateNotification(job.data.notificationId, {
        status: 'failed',
        providerError: error.message,
      });
    }
  }
}
