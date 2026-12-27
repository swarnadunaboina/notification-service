export interface SendEmailPayload {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  templateId?: string;
  templateData?: Record<string, any>;
  from?: { email: string; name?: string };
  attachments?: EmailAttachment[];
  cc?: string | string[];
  bcc?: string | string[];
}

export interface SendSmsPayload {
  to: string;
  body: string;
  from?: string;
  mediaUrl?: string[];
}

export interface SendPushPayload {
  token: string | string[];
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
  badge?: number;
  sound?: string;
  topic?: string;
  condition?: string;
}

export interface SendWhatsAppPayload {
  to: string;
  body: string;
  mediaUrl?: string;
  from?: string;
}

export interface EmailAttachment {
  content: string;
  filename: string;
  type?: string;
  disposition?: string;
}

export interface NotificationResult {
  success: boolean;
  provider: string;
  messageId?: string;
  error?: string;
  timestamp: Date;
}

export interface IEmailProvider {
  send(payload: SendEmailPayload): Promise<NotificationResult>;
}

export interface ISmsProvider {
  send(payload: SendSmsPayload): Promise<NotificationResult>;
}

export interface IPushProvider {
  send(payload: SendPushPayload): Promise<NotificationResult>;
  sendMulticast?(payload: SendPushPayload): Promise<NotificationResult>;
}

export interface IWhatsAppProvider {
  send(payload: SendWhatsAppPayload): Promise<NotificationResult>;
}
