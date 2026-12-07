"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const dotenv_1 = __importDefault(require("dotenv"));
const cors_1 = __importDefault(require("cors"));
const db_config_1 = __importDefault(require("./config/db.config"));
const db_config_2 = require("./config/db.config");
const mongoose_1 = __importDefault(require("mongoose"));
const environment_config_1 = __importDefault(require("./config/environment.config"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const company_routes_1 = __importDefault(require("./routes/company.routes"));
const apartment_routes_1 = __importDefault(require("./routes/apartment.routes"));
const appointment_routes_1 = __importDefault(require("./routes/appointment.routes"));
const visit_requests_routes_1 = __importDefault(require("./routes/visit-requests.routes"));
const favorite_routes_1 = __importDefault(require("./routes/favorite.routes"));
const inquiry_routes_1 = __importDefault(require("./routes/inquiry.routes"));
const property_requests_routes_1 = __importDefault(require("./routes/property-requests.routes"));
const homepage_property_requests_routes_1 = __importDefault(require("./routes/homepage-property-requests.routes"));
const notifications_routes_1 = __importDefault(require("./routes/notifications.routes"));
const communications_routes_1 = __importDefault(require("./routes/communications.routes"));
const furniture_vendors_routes_1 = __importDefault(require("./routes/furniture-vendors.routes"));
const furniture_routes_1 = __importDefault(require("./routes/furniture.routes"));
const agent_routes_1 = __importDefault(require("./routes/agent.routes"));
const apartment_application_routes_1 = __importDefault(require("./routes/apartment-application.routes"));
const payment_routes_1 = __importDefault(require("./routes/payment.routes"));
const blog_posts_routes_1 = __importDefault(require("./routes/blog-posts.routes"));
const memory_notes_routes_1 = __importDefault(require("./routes/memory-notes.routes"));
const testimonials_routes_1 = __importDefault(require("./routes/testimonials.routes"));
const marketing_routes_1 = __importDefault(require("./routes/marketing.routes"));
dotenv_1.default.config();
(0, db_config_1.default)();
const app = (0, express_1.default)();
// Security and CORS configuration
const allowedOrigins = [
    'http://localhost:3000',
    'https://seahomenet.com',
    'https://www.seahomenet.com',
    'https://ashy-sky-0e1fdde00.6.azurestaticapps.net',
    'https://blue-field-0aab21800.6.azurestaticapps.net',
    environment_config_1.default.FRONTEND_URL,
    environment_config_1.default.BACKEND_URL
].filter(Boolean);
app.use((0, cors_1.default)({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'X-API-Key',
        'Accept',
        'Origin',
        'Access-Control-Request-Method',
        'Access-Control-Request-Headers'
    ],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400 // 24 hours
}));
// Body parsing middleware
app.use(express_1.default.json({
    limit: process.env.NODE_ENV === 'production' ? '10mb' : '50mb'
}));
app.use(express_1.default.urlencoded({
    extended: true,
    limit: process.env.NODE_ENV === 'production' ? '10mb' : '50mb'
}));
// Serve static files (uploads)
app.use('/uploads', express_1.default.static('uploads'));
// Security headers
app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});
// Health check endpoint
app.get('/api/health', (req, res) => {
    var _a;
    const dbStatus = (0, db_config_2.getDbStatus)();
    res.json({
        status: 'OK',
        message: 'SeaHome Net Backend is running',
        environment: environment_config_1.default.NODE_ENV,
        frontendUrl: environment_config_1.default.FRONTEND_URL,
        backendUrl: environment_config_1.default.BACKEND_URL,
        database: Object.assign({ provider: (environment_config_1.default.AZURE_COSMOS_DB_CONNECTION_STRING || ((_a = environment_config_1.default.MONGO_URI) === null || _a === void 0 ? void 0 : _a.includes('cosmos.azure.com'))) ? 'Azure Cosmos DB (Mongo API)' : 'MongoDB' }, dbStatus),
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '1.0.0'
    });
});
// Health check endpoint for monitoring
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});
// Global DB guard for Azure/Cosmos outages:
// When DB is disconnected, many controllers would otherwise throw 500s or time out.
// Return 503 quickly for DB-dependent routes.
app.use((req, res, next) => {
    if (!req.path.startsWith('/api/'))
        return next();
    // Allow health checks even when DB is down
    if (req.path === '/api/health' || req.path === '/health')
        return next();
    // Auth routes already do their own DB checks / can return meaningful errors.
    if (req.path.startsWith('/api/auth'))
        return next();
    // If DB isn't connected, fail fast
    if (mongoose_1.default.connection.readyState !== 1) {
        return res.status(503).json({
            success: false,
            message: 'Database connection unavailable. Please try again later.',
        });
    }
    return next();
});
// API Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/users', user_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
app.use('/api/companies', company_routes_1.default);
app.use('/api/apartments', apartment_routes_1.default);
app.use('/api/appointments', appointment_routes_1.default);
app.use('/api/visit-requests', visit_requests_routes_1.default);
app.use('/api/apartment-applications', apartment_application_routes_1.default);
app.use('/api/favorites', favorite_routes_1.default);
app.use('/api/inquiries', inquiry_routes_1.default);
app.use('/api/property-requests', property_requests_routes_1.default);
app.use('/api/homepage-property-requests', homepage_property_requests_routes_1.default);
app.use('/api/notifications', notifications_routes_1.default);
app.use('/api/communications', communications_routes_1.default);
app.use('/api/furniture-vendors', furniture_vendors_routes_1.default);
app.use('/api/furniture', furniture_routes_1.default);
app.use('/api/agent', agent_routes_1.default);
app.use('/api/payments', payment_routes_1.default);
app.use('/api/blog-posts', blog_posts_routes_1.default);
app.use('/api/memory-notes', memory_notes_routes_1.default);
app.use('/api/testimonials', testimonials_routes_1.default);
app.use('/api/marketing', marketing_routes_1.default);
// Error handling middleware
app.use((err, req, res, next) => {
    console.error('❌ Error:', {
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
    });
    res.status(err.status || 500).json(Object.assign({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message }, (process.env.NODE_ENV === 'development' && { stack: err.stack })));
});
// Log all incoming requests before 404 handler
app.use((req, res, next) => {
    // Only log API routes to avoid spam
    if (req.path.startsWith('/api/')) {
        console.log('🌐 Incoming request:', {
            method: req.method,
            path: req.path,
            originalUrl: req.originalUrl,
            url: req.url,
            timestamp: new Date().toISOString()
        });
    }
    next();
});
// 404 handler - log all unmatched routes for debugging
app.use('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
        console.log('❌ 404 - Route not found:', {
            method: req.method,
            path: req.path,
            originalUrl: req.originalUrl,
            url: req.url,
            registeredRoutes: []
        });
    }
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.originalUrl,
        method: req.method
    });
});
exports.default = app;
