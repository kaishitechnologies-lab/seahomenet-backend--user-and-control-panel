"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
// Environment Configuration
const config = {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT || '5000'),
    // Azure App Service sets WEBSITE_HOSTNAME, use 0.0.0.0 for Azure, localhost for local
    HOST: process.env.WEBSITE_HOSTNAME ? '0.0.0.0' : (process.env.HOST || 'localhost'),
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
    BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:5000',
    DB_NAME: process.env.DB_NAME || 'sea-home-net',
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/sea-home-net',
    JWT_SECRET: process.env.JWT_SECRET || 'your-local-jwt-secret-change-this',
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    AZURE_COSMOS_DB_CONNECTION_STRING: process.env.AZURE_COSMOS_DB_CONNECTION_STRING || (((_a = process.env.MONGO_URI) === null || _a === void 0 ? void 0 : _a.includes('cosmos.azure.com')) ? process.env.MONGO_URI : undefined),
};
const finalConfig = config;
exports.default = finalConfig;
