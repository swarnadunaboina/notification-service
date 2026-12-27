export enum NotificationChannel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  IN_APP = 'in_app',
  WHATSAPP = 'whatsapp',
}

export enum NotificationStatus {
  PENDING = 'pending',
  QUEUED = 'queued',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed',
  READ = 'read',
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum EmailProvider {
  SENDGRID = 'sendgrid',
  SES = 'ses',
}

export enum SmsProvider {
  TWILIO = 'twilio',
  SNS = 'sns',
}

export enum PushProvider {
  FCM = 'fcm',
  APNS = 'apns',
}

export enum TemplateCategory {
  TRANSACTIONAL = 'transactional',
  MARKETING = 'marketing',
  AUTH = 'auth',
  ALERT = 'alert',
  SYSTEM = 'system',
}
