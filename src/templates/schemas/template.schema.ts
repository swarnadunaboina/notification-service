import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { NotificationChannel, TemplateCategory } from '../../common/enums/notification.enum';

export type TemplateDocument = Template & Document;

@Schema({
  timestamps: true,
  collection: 'notification_templates',
  versionKey: false,
})
export class Template {
  @Prop({ type: String, required: true, unique: true, index: true })
  slug: string;

  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String })
  description?: string;

  @Prop({
    type: String,
    enum: Object.values(NotificationChannel),
    required: true,
    index: true,
  })
  channel: NotificationChannel;

  @Prop({
    type: String,
    enum: Object.values(TemplateCategory),
    default: TemplateCategory.TRANSACTIONAL,
  })
  category: TemplateCategory;

  @Prop({ type: String })
  subject?: string;

  @Prop({ type: String, required: true })
  body: string;

  @Prop({ type: String })
  htmlBody?: string;

  // ── Handlebars variables schema ───────────────────────────────────────────
  @Prop({ type: [String], default: [] })
  variables: string[];

  // ── Localisation ─────────────────────────────────────────────────────────
  @Prop({ type: String, default: 'en' })
  locale: string;

  // ── SendGrid template ID (optional external ref) ──────────────────────────
  @Prop({ type: String })
  sendgridTemplateId?: string;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;

  @Prop({ type: Object })
  metadata?: Record<string, any>;
}

export const TemplateSchema = SchemaFactory.createForClass(Template);

TemplateSchema.index({ slug: 1, locale: 1 }, { unique: true });
TemplateSchema.index({ channel: 1, category: 1 });
