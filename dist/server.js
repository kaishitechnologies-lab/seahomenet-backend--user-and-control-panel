"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const http_1 = __importDefault(require("http"));
const app_1 = __importDefault(require("./app"));
const socket_io_1 = require("socket.io");
const socket_1 = require("./utils/socket");
const environment_config_1 = __importDefault(require("./config/environment.config"));
// Create HTTP server
const server = http_1.default.createServer(app_1.default);
// Create Socket.IO server with CORS
exports.io = new socket_io_1.Server(server, {
    cors: {
        origin: [
            'http://localhost:3000',
            'https://seahomenet.com',
            'https://www.seahomenet.com',
            environment_config_1.default.FRONTEND_URL,
            environment_config_1.default.BACKEND_URL
        ].filter(Boolean),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
    },
    transports: ['websocket', 'polling']
});
// Set Socket.IO instance globally (for getSocketIO usage)
(0, socket_1.setSocketIO)(exports.io);
// Handle Socket.IO connections and room logic
exports.io.on('connection', (socket) => {
    console.log('🔌 New client connected:', socket.id);
    // Listen for join event from client
    socket.on('join', (data) => {
        // Handle both object format and string format
        if (typeof data === 'string') {
            socket.join(data);
            console.log(`👤 User joined room: ${data}`);
        }
        else {
            const userRoom = `user_${data.userId}`;
            const roleRoom = `role_${data.role}`;
            socket.join(userRoom);
            socket.join(roleRoom);
            console.log(`👤 User joined rooms: ${userRoom}, ${roleRoom}`);
        }
    });
    // Also handle direct room join
    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`👤 User joined room directly: ${room}`);
    });
    // Handle property requests room join
    socket.on('join_property_requests', (data) => {
        if (typeof data === 'string') {
            socket.join(`property_requests_${data}`);
            console.log(`👤 User joined property requests room: property_requests_${data}`);
        }
        else {
            const room = `property_requests_${data.userId}`;
            socket.join(room);
            console.log(`👤 User joined property requests room: ${room} (${data.userEmail || 'no email'})`);
        }
    });
    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected:', socket.id);
    });
});
// Start the server
// Azure App Service requires binding to 0.0.0.0 and using PORT from environment
const port = parseInt(process.env.PORT || String(environment_config_1.default.PORT), 10);
const host = process.env.WEBSITE_HOSTNAME ? '0.0.0.0' : environment_config_1.default.HOST;
server.listen(port, host, () => {
    console.log('🚀 SeaHome Net Backend Server Started');
    console.log(`📍 Environment: ${environment_config_1.default.NODE_ENV}`);
    console.log(`🌐 Server running on: http://${host}:${port}`);
    console.log(`🔌 Socket.IO enabled on: ws://${host}:${port}`);
    console.log(`🎨 Frontend URL: ${environment_config_1.default.FRONTEND_URL}`);
    console.log(`🔧 Backend URL: ${environment_config_1.default.BACKEND_URL}`);
    if (process.env.WEBSITE_HOSTNAME) {
        console.log('☁️  Azure App Service mode');
        console.log(`🌍 Website Hostname: ${process.env.WEBSITE_HOSTNAME}`);
    }
    else {
        console.log('🏠 Local development mode');
    }
});
// Handle server errors
server.on('error', (error) => {
    if (error.syscall !== 'listen') {
        throw error;
    }
    const bind = typeof port === 'string' ? 'Pipe ' + port : 'Port ' + port;
    switch (error.code) {
        case 'EACCES':
            console.error(`❌ ${bind} requires elevated privileges`);
            process.exit(1);
            break;
        case 'EADDRINUSE':
            console.error(`❌ ${bind} is already in use`);
            process.exit(1);
            break;
        default:
            throw error;
    }
});
// Graceful shutdown handling
process.on('SIGTERM', () => {
    console.log('🛑 SIGTERM received, shutting down gracefully');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});
process.on('SIGINT', () => {
    console.log('🛑 SIGINT received, shutting down gracefully');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});
