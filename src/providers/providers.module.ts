import { Module, Global } from '@nestjs/common';
// ── Active providers ──────────────────────────────────────────────────────────
import { SendGridProvider } from './email/sendgrid.provider';
import { TwilioProvider } from './sms/twilio.provider';
// ── Future providers (imported but not wired until credentials are set) ───────
import { SesProvider } from './email/ses.provider';
import { SnsProvider } from './sms/sns.provider';
import { FcmProvider } from './push/fcm.provider';
import { WhatsAppProvider } from './whatsapp/whatsapp.provider';

@Global()
@Module({
  providers: [
    // Active
    SendGridProvider,
    TwilioProvider,
    // Future — registered so the DI graph resolves; each guards itself at init
    SesProvider,
    SnsProvider,
    FcmProvider,
    WhatsAppProvider,
  ],
  exports: [
    SendGridProvider,
    TwilioProvider,
    SesProvider,
    SnsProvider,
    FcmProvider,
    WhatsAppProvider,
  ],
})
export class ProvidersModule {}
