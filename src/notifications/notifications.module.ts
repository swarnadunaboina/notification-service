import { Module } from '@nestjs/common';
// import { BullModule } from '@nestjs/bull';              // commented — Redis/Bull not available
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { TemplatesModule } from '../templates/templates.module';
// import { NOTIFICATION_QUEUE } from '../queue/notification.processor'; // commented — Redis not available
import { SendGridProvider } from '../providers/email/sendgrid.provider';
import { TwilioProvider } from '../providers/sms/twilio.provider';

@Module({
  imports: [
    // BullModule.registerQueue({ name: NOTIFICATION_QUEUE }), // commented — Redis/Bull not available
    TemplatesModule,
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, SendGridProvider, TwilioProvider],
  exports: [NotificationsService],
})
export class NotificationsModule {}
