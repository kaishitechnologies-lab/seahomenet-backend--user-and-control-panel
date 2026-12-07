import path from 'path';
import dotenv from 'dotenv';

// Must load before reading process.env — other modules import this file
// before app.ts can call dotenv.config().
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

// Environment Configuration
export interface EnvironmentConfig {
  NODE_ENV: string;
  PORT: number;
  HOST: string;
  FRONTEND_URL: string;
  BACKEND_URL: string;
  DB_NAME: string;
  MONGO_URI?: string;
  JWT_SECRET: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  AZURE_COSMOS_DB_CONNECTION_STRING?: string;
  GOOGLE_SHEETS_WEBHOOK_URL?: string;
  GOOGLE_SHEETS_WEBHOOK_SECRET?: string;
}

// Environment Configuration
const config: EnvironmentConfig = {
  NODE_ENV: process.env.NODE_ENV || (process.env.WEBSITE_HOSTNAME ? 'production' : 'development'),
  PORT: parseInt(process.env.PORT || '4500'),
  // Azure App Service sets WEBSITE_HOSTNAME, use 0.0.0.0 for Azure, localhost for local
  HOST: process.env.WEBSITE_HOSTNAME ? '0.0.0.0' : (process.env.HOST || 'localhost'),
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
  BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:4500',
  DB_NAME: process.env.DB_NAME || 'sea-home-net-db',
  MONGO_URI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017',
  JWT_SECRET: process.env.JWT_SECRET || 'your-local-jwt-secret-change-this',
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  AZURE_COSMOS_DB_CONNECTION_STRING: process.env.AZURE_COSMOS_DB_CONNECTION_STRING || (process.env.MONGO_URI?.includes('cosmos.azure.com') ? process.env.MONGO_URI : undefined),
  GOOGLE_SHEETS_WEBHOOK_URL: process.env.GOOGLE_SHEETS_WEBHOOK_URL,
  GOOGLE_SHEETS_WEBHOOK_SECRET: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET,
};

const finalConfig: EnvironmentConfig = config;

export default finalConfig;
