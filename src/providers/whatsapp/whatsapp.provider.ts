import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as twilio from 'twilio';
import {
  IWhatsAppProvider,
  SendWhatsAppPayload,
  NotificationResult,
} from '../../common/interfaces/provider.interface';

@Injectable()
export class WhatsAppProvider implements IWhatsAppProvider {
  private readonly logger = new Logger(WhatsAppProvider.name);
  private client: twilio.Twilio;

  constructor(private readonly config: ConfigService) {
    const accountSid = this.config.get<string>('twilio.accountSid');
    const authToken = this.config.get<string>('twilio.authToken');

    if (accountSid && accountSid.startsWith('AC') && authToken && authToken !== 'REPLACE_ME') {
      this.client = twilio(accountSid, authToken);
      this.logger.log('WhatsApp (Twilio) provider initialized');
    } else {
      this.logger.warn('Twilio credentials not configured — WhatsApp will be skipped');
    }
  }

  async send(payload: SendWhatsAppPayload): Promise<NotificationResult> {
    if (!this.client) {
      return { success: false, provider: 'whatsapp-twilio', error: 'WhatsApp (Twilio) not configured', timestamp: new Date() };
    }
    const from =
      payload.from || this.config.get<string>('twilio.whatsappFrom') || 'whatsapp:+14155238886';
    const to = payload.to.startsWith('whatsapp:') ? payload.to : `whatsapp:${payload.to}`;

    try {
      const message = await this.client.messages.create({
        from,
        to,
        body: payload.body,
        ...(payload.mediaUrl && { mediaUrl: [payload.mediaUrl] }),
      });

      this.logger.log(`WhatsApp sent via Twilio — SID: ${message.sid}`);
      return {
        success: true,
        provider: 'whatsapp-twilio',
        messageId: message.sid,
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error('WhatsApp send failed', error.message);
      return {
        success: false,
        provider: 'whatsapp-twilio',
        error: error.message,
        timestamp: new Date(),
      };
    }
  }
}
