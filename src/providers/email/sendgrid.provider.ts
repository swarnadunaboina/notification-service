import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sgMail from '@sendgrid/mail';
import { IEmailProvider, SendEmailPayload, NotificationResult } from '../../common/interfaces/provider.interface';

@Injectable()
export class SendGridProvider implements IEmailProvider {
  private readonly logger = new Logger(SendGridProvider.name);

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('sendgrid.apiKey');
    if (apiKey) {
      sgMail.setApiKey(apiKey);
      this.logger.log('SendGrid provider initialized');
    } else {
      this.logger.warn('SENDGRID_API_KEY not set — email sending will fail');
    }
  }

  async send(payload: SendEmailPayload): Promise<NotificationResult> {
    const fromEmail = payload.from?.email || this.config.get<string>('sendgrid.fromEmail');
    const fromName = payload.from?.name || this.config.get<string>('sendgrid.fromName');

    try {
      const msg: sgMail.MailDataRequired = {
        to: payload.to,
        from: { email: fromEmail, name: fromName },
        subject: payload.subject,
        ...(payload.text && { text: payload.text }),
        ...(payload.html && { html: payload.html }),
        ...(payload.templateId && { templateId: payload.templateId }),
        ...(payload.templateData && { dynamicTemplateData: payload.templateData }),
        ...(payload.cc && { cc: payload.cc }),
        ...(payload.bcc && { bcc: payload.bcc }),
        ...(payload.attachments && {
          attachments: payload.attachments.map((a) => ({
            content: a.content,
            filename: a.filename,
            type: a.type || 'application/octet-stream',
            disposition: a.disposition || 'attachment',
          })),
        }),
      };

      const [response] = await sgMail.send(msg);

      this.logger.log(`Email sent via SendGrid — status: ${response.statusCode}`);

      return {
        success: true,
        provider: 'sendgrid',
        messageId: response.headers['x-message-id'] as string,
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error('SendGrid send failed', error?.response?.body || error.message);
      return {
        success: false,
        provider: 'sendgrid',
        error: error?.response?.body?.errors?.[0]?.message || error.message,
        timestamp: new Date(),
      };
    }
  }
}
