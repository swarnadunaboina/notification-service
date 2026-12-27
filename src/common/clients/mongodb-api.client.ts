import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument } from '../../notifications/schemas/notification.schema';
import { Template, TemplateDocument } from '../../templates/schemas/template.schema';

@Injectable()
export class MongodbApiClient {
  constructor(@InjectModel(Notification.name) private readonly notifications: Model<NotificationDocument>, @InjectModel(Template.name) private readonly templates: Model<TemplateDocument>) {}
  async createNotification(data: Record<string, any>) { return this.notifications.create(data); }
  async getNotificationsByUser(userId: string, page: number, limit: number, channel?: string) { const filter: any = { userId }; if (channel) filter.channel = channel; const skip = (page - 1) * limit; const [data, total] = await Promise.all([this.notifications.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), this.notifications.countDocuments(filter)]); return { data, total, page, limit }; }
  async getNotificationById(id: string | any) { const item = await this.notifications.findById(id).lean(); if (!item) throw new NotFoundException(`Notification ${id} not found`); return item; }
  async updateNotification(id: string | any, data: Record<string, any>) { const item = await this.notifications.findByIdAndUpdate(id, { $set: data }, { new: true }); if (!item) throw new NotFoundException(`Notification ${id} not found`); return item; }
  async markNotificationRead(id: string) { return this.updateNotification(id, { isRead: true, status: 'read', readAt: new Date() }); }
  async markAllReadForUser(userId: string) { const result = await this.notifications.updateMany({ userId, isRead: false }, { $set: { isRead: true, status: 'read', readAt: new Date() } }); return { updated: result.modifiedCount }; }
  async getUnreadCount(userId: string) { return { count: await this.notifications.countDocuments({ userId, isRead: false }) }; }
  async createTemplate(data: Record<string, any>) { return this.templates.create(data); }
  async getTemplates(channel?: string, category?: string) { const filter: any = { isActive: true }; if (channel) filter.channel = channel; if (category) filter.category = category; return this.templates.find(filter).sort({ createdAt: -1 }).lean(); }
  async getTemplateById(id: string) { const item = await this.templates.findById(id).lean(); if (!item) throw new NotFoundException(`Template ${id} not found`); return item; }
  async getTemplateBySlug(slug: string, locale?: string) { return this.templates.findOne({ slug, locale: locale || 'en', isActive: true }).lean(); }
  async updateTemplate(id: string, data: Record<string, any>) { const item = await this.templates.findByIdAndUpdate(id, { $set: data }, { new: true }); if (!item) throw new NotFoundException(`Template ${id} not found`); return item; }
  async deleteTemplate(id: string) { const item = await this.templates.findByIdAndDelete(id); if (!item) throw new NotFoundException(`Template ${id} not found`); }
}
