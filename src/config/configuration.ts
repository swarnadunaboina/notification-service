export default () => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 3004,
  serviceName: process.env.SERVICE_NAME || 'notification-service',

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  },

  sendgrid: {
    apiKey: process.env.SENDGRID_API_KEY,
    fromEmail: process.env.SENDGRID_FROM_EMAIL || 'swarnadunaboina@gmail.com',
    fromName: process.env.SENDGRID_FROM_NAME || 'ServoraInfoTech',
  },

  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || 'us-east-1',
    sesFromEmail: process.env.AWS_SES_FROM_EMAIL || 'noreply@servora.com',
    snsRegion: process.env.AWS_SNS_REGION || 'us-east-1',
  },

  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    fromNumber: process.env.TWILIO_FROM_NUMBER,
    whatsappFrom: process.env.TWILIO_WHATSAPP_FROM,
  },

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  providers: {
    // Active: 'sendgrid' for email, 'twilio' for SMS
    // Future: 'ses' | 'sns' | 'fcm' | 'whatsapp'
    defaultEmail: process.env.DEFAULT_EMAIL_PROVIDER || 'sendgrid',
    defaultSms: process.env.DEFAULT_SMS_PROVIDER || 'twilio',
    defaultPush: process.env.DEFAULT_PUSH_PROVIDER || 'fcm',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'change-me-in-production',
    expiry: process.env.JWT_EXPIRY || '1d',
  },

  services: {
    userAuth: process.env.USER_AUTH_SERVICE_URL || 'http://localhost:3001',
    profile: process.env.PROFILE_SERVICE_URL || 'http://localhost:3002',
  },
});
