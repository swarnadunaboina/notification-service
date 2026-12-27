import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import {
  IPushProvider,
  SendPushPayload,
  NotificationResult,
} from '../../common/interfaces/provider.interface';

@Injectable()
export class FcmProvider implements IPushProvider, OnModuleInit {
  private readonly logger = new Logger(FcmProvider.name);
  private app: admin.app.App;

  constructor(private readonly config: ConfigService) {}

  onModuleInit() {
    const projectId = this.config.get<string>('firebase.projectId');
    const clientEmail = this.config.get<string>('firebase.clientEmail');
    const privateKey = this.config.get<string>('firebase.privateKey');

    if (!projectId || !clientEmail || !privateKey || !privateKey.includes('-----BEGIN')) {
      this.logger.warn('Firebase credentials not set — FCM push will not work');
      return;
    }

    // Prevent re-initialisation in watch mode
    if (!admin.apps.length) {
      this.app = admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
      });
    } else {
      this.app = admin.apps[0];
    }

    this.logger.log('Firebase FCM provider initialized');
  }

  async send(payload: SendPushPayload): Promise<NotificationResult> {
    if (!this.app) {
      return {
        success: false,
        provider: 'fcm',
        error: 'Firebase not initialized',
        timestamp: new Date(),
      };
    }

    // Single device or topic
    const isSingleToken = typeof payload.token === 'string';

    try {
      if (isSingleToken) {
        const message: admin.messaging.Message = {
          token: payload.token as string,
          notification: {
            title: payload.title,
            body: payload.body,
            ...(payload.imageUrl && { imageUrl: payload.imageUrl }),
          },
          ...(payload.data && { data: payload.data }),
          android: { priority: 'high' },
          apns: {
            payload: {
              aps: {
                sound: (payload.sound as any) || 'default',
                badge: payload.badge,
              },
            },
          },
        };

        const messageId = await admin.messaging(this.app).send(message);
        this.logger.log(`FCM single push sent — messageId: ${messageId}`);
        return { success: true, provider: 'fcm', messageId, timestamp: new Date() };
      } else {
        return await this.sendMulticast(payload);
      }
    } catch (error: any) {
      this.logger.error('FCM push failed', error.message);
      return { success: false, provider: 'fcm', error: error.message, timestamp: new Date() };
    }
  }

  async sendMulticast(payload: SendPushPayload): Promise<NotificationResult> {
    const tokens = Array.isArray(payload.token) ? payload.token : [payload.token];

    try {
      const message: admin.messaging.MulticastMessage = {
        tokens,
        notification: {
          title: payload.title,
          body: payload.body,
          ...(payload.imageUrl && { imageUrl: payload.imageUrl }),
        },
        ...(payload.data && { data: payload.data }),
        android: { priority: 'high' },
        apns: {
          payload: { aps: { sound: (payload.sound as any) || 'default', badge: payload.badge } },
        },
      };

      const response = await admin.messaging(this.app).sendEachForMulticast(message);
      this.logger.log(
        `FCM multicast — success: ${response.successCount}, failure: ${response.failureCount}`,
      );

      return {
        success: response.successCount > 0,
        provider: 'fcm',
        messageId: `multicast-${response.successCount}/${tokens.length}`,
        timestamp: new Date(),
      };
    } catch (error: any) {
      this.logger.error('FCM multicast failed', error.message);
      return { success: false, provider: 'fcm', error: error.message, timestamp: new Date() };
    }
  }
}
