import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { ISmsProvider, SendSmsPayload, NotificationResult } from '../../common/interfaces/provider.interface';

@Injectable()
export class SnsProvider implements ISmsProvider {
  private readonly logger = new Logger(SnsProvider.name);
  private sns: AWS.SNS | null = null;

  constructor(private readonly config: ConfigService) {
    const accessKeyId = this.config.get<string>('aws.accessKeyId');
    const secretAccessKey = this.config.get<string>('aws.secretAccessKey');

    if (!accessKeyId || accessKeyId === 'REPLACE_ME' || !secretAccessKey || secretAccessKey === 'REPLACE_ME') {
      this.logger.warn('AWS SNS credentials not configured — SMS via SNS will be skipped (future provider)');
      return;
    }

    this.sns = new AWS.SNS({
      accessKeyId,
      secretAccessKey,
      region: this.config.get<string>('aws.snsRegion'),
    });
    this.logger.log('AWS SNS provider initialized');
  }

  async send(payload: SendSmsPayload): Promise<NotificationResult> {
    if (!this.sns) {
      return { success: false, provider: 'sns', error: 'SNS not configured', timestamp: new Date() };
    }

    const params: AWS.SNS.PublishInput = {
      PhoneNumber: payload.to,
      Message: payload.body,
      MessageAttributes: {
        'AWS.SNS.SMS.SMSType': {
          DataType: 'String',
          StringValue: 'Transactional',
        },
      },
    };

    try {
      const result = await this.sns.publish(params).promise();
      this.logger.log(`SMS sent via SNS — MessageId: ${result.MessageId}`);
      return { success: true, provider: 'sns', messageId: result.MessageId, timestamp: new Date() };
    } catch (error: any) {
      this.logger.error('SNS SMS failed', error.message);
      return { success: false, provider: 'sns', error: error.message, timestamp: new Date() };
    }
  }
}
