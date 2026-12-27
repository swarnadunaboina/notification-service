import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { NOTIFICATION_QUEUE, NotificationProcessor } from './notification.processor';

@Module({
  imports: [
    BullModule.registerQueue({ name: NOTIFICATION_QUEUE }),
  ],
  providers: [NotificationProcessor],
  exports: [BullModule],
})
export class QueueModule {}
