import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Notification, NotificationSchema } from '../notifications/schemas/notification.schema';
import { Template, TemplateSchema } from '../templates/schemas/template.schema';
import { MongodbApiClient } from './clients/mongodb-api.client';

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: Notification.name, schema: NotificationSchema }, { name: Template.name, schema: TemplateSchema }])],
  providers: [MongodbApiClient],
  exports: [MongodbApiClient],
})
export class DatabaseModule {}
