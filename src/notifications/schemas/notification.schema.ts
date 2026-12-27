import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  NotificationChannel,
  NotificationStatus,
  NotificationPriority,
} from '../../common/enums/notification.enum';

export type NotificationDocument = Notification & Document;

@Schema({
  timestamps: true,
  collection: 'notifications',
  versionKey: false,
})
export class Notification {
  @Prop({ type: String, required: true, index: true })
  userId: string;

  @Prop({
    type: String,
    enum: Object.values(NotificationChannel),
    required: true,
    index: true,
  })
  channel: NotificationChannel;

  @Prop({
    type: String,
    enum: Object.values(NotificationStatus),
    default: NotificationStatus.PENDING,
    index: true,
  })
  status: NotificationStatus;

  @Prop({
    type: String,
    enum: Object.values(NotificationPriority),
    default: NotificationPriority.NORMAL,
  })
  priority: NotificationPriority;

  @Prop({ type: String, required: true })
  title: string;

  @Prop({ type: String, required: true })
  body: string;

  @Prop({ type: String })
  subject?: string;

  // ── Recipient ────────────────────────────────────────────────────────────
  @Prop({ type: String })
  recipientEmail?: string;

  @Prop({ type: String })
  recipientPhone?: string;

  @Prop({ type: String })
  recipientDeviceToken?: string;

  // ── Template ─────────────────────────────────────────────────────────────
  @Prop({ type: Types.ObjectId, ref: 'Template' })
  templateId?: Types.ObjectId;

  @Prop({ type: Object })
  templateData?: Record<string, any>;

  // ── Provider tracking ─────────────────────────────────────────────────────
  @Prop({ type: String })
  provider?: string;

  @Prop({ type: String })
  providerMessageId?: string;

  @Prop({ type: String })
  providerError?: string;

  // ── Scheduling ────────────────────────────────────────────────────────────
  @Prop({ type: Date })
  scheduledAt?: Date;

  @Prop({ type: Date })
  sentAt?: Date;

  @Prop({ type: Date })
  deliveredAt?: Date;

  @Prop({ type: Date })
  readAt?: Date;

  // ── Metadata ──────────────────────────────────────────────────────────────
  @Prop({ type: Object })
  metadata?: Record<string, any>;

  @Prop({ type: Number, default: 0 })
  retryCount: number;

  @Prop({ type: Boolean, default: false })
  isRead: boolean;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

// ── Indexes ──────────────────────────────────────────────────────────────────
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ status: 1, scheduledAt: 1 });
NotificationSchema.index({ channel: 1, status: 1 });
