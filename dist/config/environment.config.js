"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const dotenv_1 = __importDefault(require("dotenv"));
// Must load before reading process.env — other modules import this file
// before app.ts can call dotenv.config().
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, '../../.env') });
dotenv_1.default.config();
// Environment Configuration
const config = {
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
    AZURE_COSMOS_DB_CONNECTION_STRING: process.env.AZURE_COSMOS_DB_CONNECTION_STRING || (((_a = process.env.MONGO_URI) === null || _a === void 0 ? void 0 : _a.includes('cosmos.azure.com')) ? process.env.MONGO_URI : undefined),
    GOOGLE_SHEETS_WEBHOOK_URL: process.env.GOOGLE_SHEETS_WEBHOOK_URL,
    GOOGLE_SHEETS_WEBHOOK_SECRET: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET,
};
const finalConfig = config;
exports.default = finalConfig;
