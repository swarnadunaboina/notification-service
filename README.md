# 📬 Notification Service — Servora InfoTech

Multi-channel notification microservice built with **NestJS + TypeScript**.  
Integrates seamlessly with the Servora backend ecosystem (user-auth-service, profile-service, chat-bot-service, Next.js portal).

---

## 🏗️ Architecture

```
notification-service/
├── src/
│   ├── main.ts                        # Bootstrap, Swagger, global middleware
│   ├── app.module.ts                  # Root module (MongoDB, Redis/Bull, Config)
│   ├── config/
│   │   └── configuration.ts          # Typed config factory
│   ├── common/
│   │   ├── enums/notification.enum.ts # Channel, Status, Priority enums
│   │   └── interfaces/               # Provider contracts
│   ├── providers/                     # Pluggable provider layer
│   │   ├── email/
│   │   │   ├── sendgrid.provider.ts  # SendGrid
│   │   │   └── ses.provider.ts       # AWS SES
│   │   ├── sms/
│   │   │   ├── twilio.provider.ts    # Twilio SMS
│   │   │   └── sns.provider.ts       # AWS SNS
│   │   ├── push/
│   │   │   └── fcm.provider.ts       # Firebase FCM (+ APNs via FCM)
│   │   └── whatsapp/
│   │       └── whatsapp.provider.ts  # WhatsApp via Twilio
│   ├── templates/                     # Handlebars template engine
│   │   ├── schemas/template.schema.ts
│   │   ├── dto/create-template.dto.ts
│   │   ├── template-engine.service.ts
│   │   ├── templates.service.ts
│   │   ├── templates.controller.ts
│   │   └── templates.module.ts
│   ├── queue/                         # Bull queue (Redis-backed)
│   │   ├── notification.processor.ts
│   │   └── queue.module.ts
│   └── notifications/                 # Core domain
│       ├── schemas/notification.schema.ts
│       ├── dto/
│       │   ├── send-notification.dto.ts
│       │   ├── send-email.dto.ts
│       │   ├── send-sms.dto.ts
│       │   └── send-push.dto.ts
│       ├── notifications.service.ts
│       ├── notifications.controller.ts
│       └── notifications.module.ts
├── .env / .env.example
├── package.json
├── tsconfig.json
└── nest-cli.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas)
- Redis (local or managed — required for Bull queue)

### 1. Install dependencies
```bash
cd D:\ServoraInfoTech\Backend-Services\notification-service
npm install
```

### 2. Configure environment
```bash
copy .env.example .env
# Open .env and fill in your real API keys
```

### 3. Start in development
```bash
npm run start:dev
```

The service starts on **http://localhost:3004**  
Swagger UI: **http://localhost:3004/api/docs**

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/notifications/send` | Generic send (any channel) |
| `POST` | `/api/v1/notifications/email` | Send email (SendGrid / SES) |
| `POST` | `/api/v1/notifications/sms` | Send SMS (Twilio / SNS) |
| `POST` | `/api/v1/notifications/push` | Send push (FCM / APNs) |
| `GET` | `/api/v1/notifications/user/:userId` | User notification history |
| `GET` | `/api/v1/notifications/user/:userId/unread-count` | Unread count |
| `PUT` | `/api/v1/notifications/:id/read` | Mark single notification as read |
| `PUT` | `/api/v1/notifications/user/:userId/read-all` | Mark all as read |
| `POST` | `/api/v1/notifications/templates` | Create template |
| `GET` | `/api/v1/notifications/templates` | List templates |
| `GET` | `/api/v1/notifications/templates/:id` | Get template by ID |
| `GET` | `/api/v1/notifications/templates/slug/:slug` | Get template by slug |
| `PUT` | `/api/v1/notifications/templates/:id` | Update template |
| `DELETE` | `/api/v1/notifications/templates/:id` | Delete template |

---

## 📧 Channels & Providers

| Channel | Providers |
|---------|-----------|
| Email | **SendGrid** (default), **AWS SES** |
| SMS | **Twilio** (default), **AWS SNS** |
| Push | **Firebase FCM** (Android + iOS via APNs bridge) |
| In-App | MongoDB-backed feed |
| WhatsApp | Twilio WhatsApp Business API |

Switch provider per-request via the `provider` field, or set defaults in `.env`:
```
DEFAULT_EMAIL_PROVIDER=sendgrid   # sendgrid | ses
DEFAULT_SMS_PROVIDER=twilio       # twilio | sns
DEFAULT_PUSH_PROVIDER=fcm         # fcm
```

---

## 🎨 Template Engine

Templates use **Handlebars** with built-in helpers: `upper`, `lower`, `capitalize`, `formatDate`, `eq`, `ne`, `year`.

**Create a template:**
```json
POST /api/v1/notifications/templates
{
  "slug": "welcome-email",
  "name": "Welcome Email",
  "channel": "email",
  "subject": "Welcome to {{appName}}, {{firstName}}!",
  "body": "Hello {{firstName}}, welcome to Servora!",
  "htmlBody": "<h1>Hello {{firstName}}!</h1><p>Welcome to <strong>{{appName}}</strong>.</p>",
  "variables": ["firstName", "appName"]
}
```

**Send using template:**
```json
POST /api/v1/notifications/email
{
  "to": "user@example.com",
  "subject": "ignored — overridden by template",
  "templateSlug": "welcome-email",
  "templateData": { "firstName": "Alice", "appName": "Servora" }
}
```

---

## ⏱️ Scheduled Notifications

Pass `scheduledAt` (ISO 8601) in any send request:

```json
POST /api/v1/notifications/send
{
  "userId": "user_123",
  "channel": "email",
  "title": "Reminder",
  "body": "Your session starts in 1 hour",
  "recipientEmail": "user@example.com",
  "scheduledAt": "2026-03-03T15:00:00.000Z"
}
```

---

## 🔗 Integration with other Servora services

| Service | Path | Notes |
|---------|------|-------|
| user-auth-service | `D:\ServoraInfoTech\Backend-Services\user-auth-service` | Provides `userId` |
| profile-service | `D:\ServoraInfoTech\Backend-Services\profile-service` | Email/phone lookup |
| chat-bot-service | `D:\ServoraInfoTech\Backend-Services\chat-boat-service` | Bot-triggered alerts |
| Frontend (Next.js) | `D:\ServoraInfoTech\B2C\my-plateform-portal` | In-app polling / SSE |
| MongoDB | `D:\ServoraInfoTech\DB\mongodb-app` | Shared DB config |

---

## 🛠️ Scripts

```bash
npm run start:dev     # watch mode
npm run build         # compile to dist/
npm run start:prod    # run compiled
npm run test          # unit tests
npm run test:e2e      # e2e tests
npm run lint          # ESLint
```
