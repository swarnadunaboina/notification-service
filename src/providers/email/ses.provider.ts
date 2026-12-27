import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { IEmailProvider, SendEmailPayload, NotificationResult } from '../../common/interfaces/provider.interface';

@Injectable()
export class SesProvider implements IEmailProvider {
  private readonly logger = new Logger(SesProvider.name);
  private ses: AWS.SES | null = null;

  constructor(private readonly config: ConfigService) {
    const accessKeyId = this.config.get<string>('aws.accessKeyId');
    const secretAccessKey = this.config.get<string>('aws.secretAccessKey');

    if (!accessKeyId || accessKeyId === 'REPLACE_ME' || !secretAccessKey || secretAccessKey === 'REPLACE_ME') {
      this.logger.warn('AWS SES credentials not configured — email via SES will be skipped (future provider)');
      return;
    }

    this.ses = new AWS.SES({
      accessKeyId,
      secretAccessKey,
      region: this.config.get<string>('aws.region'),
    });
    this.logger.log('AWS SES provider initialized');
  }

  async send(payload: SendEmailPayload): Promise<NotificationResult> {
    if (!this.ses) {
      return { success: false, provider: 'ses', error: 'SES not configured', timestamp: new Date() };
    }

    const fromEmail =
      payload.from?.email || this.config.get<string>('aws.sesFromEmail');
    const fromName = payload.from?.name || 'Servora';

    const toAddresses = Array.isArray(payload.to) ? payload.to : [payload.to];
    const ccAddresses = payload.cc
      ? Array.isArray(payload.cc)
        ? payload.cc
        : [payload.cc]
      : undefined;
    const bccAddresses = payload.bcc
      ? Array.isArray(payload.bcc)
        ? payload.bcc
        : [payload.bcc]
      : undefined;

    const params: AWS.SES.SendEmailRequest = {
      Source: fromName ? `${fromName} <${fromEmail}>` : fromEmail,
      Destination: {
        ToAddresses: toAddresses,
        ...(ccAddresses && { CcAddresses: ccAddresses }),
        ...(bccAddresses && { BccAddresses: bccAddresses }),
      },
      Message: {
        Subject: { Data: payload.subject, Charset: 'UTF-8' },
        Body: {
          ...(payload.text && { Text: { Data: payload.text, Charset: 'UTF-8' } }),
          ...(payload.html && { Html: { Data: payload.html, Charset: 'UTF-8' } }),
        },
      },
    };

    try {
      const result = await this.ses.sendEmail(params).promise();
      this.logger.log(`Email sent via SES — MessageId: ${result.MessageId}`);
      return {
        success: true,
        provider: 'ses',
        messageId: result.MessageId,
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error('SES send failed', error.message);
      return { success: false, provider: 'ses', error: error.message, timestamp: new Date() };
    }
  }
}
