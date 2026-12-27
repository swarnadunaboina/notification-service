import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as twilio from 'twilio';
import { ISmsProvider, SendSmsPayload, NotificationResult } from '../../common/interfaces/provider.interface';

@Injectable()
export class TwilioProvider implements ISmsProvider {
  private readonly logger = new Logger(TwilioProvider.name);
  private client: twilio.Twilio;

  constructor(private readonly config: ConfigService) {
    const accountSid = this.config.get<string>('twilio.accountSid');
    const authToken = this.config.get<string>('twilio.authToken');

    if (accountSid && accountSid.startsWith('AC') && authToken && authToken !== 'REPLACE_ME') {
      this.client = twilio(accountSid, authToken);
      this.logger.log('Twilio SMS provider initialized');
    } else {
      this.logger.warn('Twilio credentials not configured — SMS via Twilio will be skipped');
    }
  }

  async send(payload: SendSmsPayload): Promise<NotificationResult> {
    if (!this.client) {
      return { success: false, provider: 'twilio', error: 'Twilio not configured', timestamp: new Date() };
    }
    const from = payload.from || this.config.get<string>('twilio.fromNumber');

    try {
      const message = await this.client.messages.create({
        to: payload.to,
        from,
        body: payload.body,
        ...(payload.mediaUrl && { mediaUrl: payload.mediaUrl }),
      });

      this.logger.log(`SMS sent via Twilio — SID: ${message.sid}`);
      return { success: true, provider: 'twilio', messageId: message.sid, timestamp: new Date() };
    } catch (error: any) {
      this.logger.error('Twilio SMS failed', error.message);
      return { success: false, provider: 'twilio', error: error.message, timestamp: new Date() };
    }
  }
}
