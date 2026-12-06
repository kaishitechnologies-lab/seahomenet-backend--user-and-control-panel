"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const environment_config_1 = __importDefault(require("./environment.config"));
dotenv_1.default.config();
const connectDB = () => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        let mongoURI;
        const isCosmosDB = ((_a = environment_config_1.default.MONGO_URI) === null || _a === void 0 ? void 0 : _a.includes('cosmos.azure.com')) || environment_config_1.default.AZURE_COSMOS_DB_CONNECTION_STRING;
        if (environment_config_1.default.AZURE_COSMOS_DB_CONNECTION_STRING) {
            mongoURI = environment_config_1.default.AZURE_COSMOS_DB_CONNECTION_STRING;
            console.log('🌐 Connecting to Azure Cosmos DB...');
        }
        else if (environment_config_1.default.MONGO_URI) {
            mongoURI = environment_config_1.default.MONGO_URI;
            if (isCosmosDB) {
                console.log('🌐 Connecting to Azure Cosmos DB...');
            }
            else {
                console.log('🔧 Connecting to MongoDB...');
            }
        }
        else {
            mongoURI = 'mongodb://localhost:27017/sea-home-net';
            console.log('🏠 Connecting to local MongoDB...');
        }
        const connectionOptions = {
            dbName: environment_config_1.default.DB_NAME,
        };
        // Add Azure Cosmos DB specific options
        if (isCosmosDB) {
            connectionOptions.retryWrites = false;
            connectionOptions.maxPoolSize = 10;
            connectionOptions.serverSelectionTimeoutMS = 30000; // Increased from 5000 to 30000 (30 seconds)
            connectionOptions.socketTimeoutMS = 45000;
            connectionOptions.connectTimeoutMS = 30000; // Add connection timeout
            connectionOptions.heartbeatFrequencyMS = 10000;
            // Additional Cosmos DB options
            connectionOptions.tls = true;
            connectionOptions.tlsInsecure = false;
            connectionOptions.authSource = 'admin'; // Cosmos DB uses 'admin' as auth source
            console.log('🌐 Using Azure Cosmos DB connection options');
            console.log('🔍 Connection string preview:', mongoURI.replace(/:[^:@]+@/, ':****@')); // Hide password
        }
        yield mongoose_1.default.connect(mongoURI, connectionOptions);
        if (isCosmosDB) {
            console.log(`✅ Azure Cosmos DB connected successfully to database: ${connectionOptions.dbName}`);
        }
        else {
            console.log(`✅ MongoDB connected successfully to database: ${connectionOptions.dbName}`);
        }
    }
    catch (err) {
        console.error('❌ Database connection error:', err);
        console.log('💡 Please check your database connection settings');
        if ((_b = environment_config_1.default.MONGO_URI) === null || _b === void 0 ? void 0 : _b.includes('cosmos.azure.com')) {
            console.log('🌐 Azure Cosmos DB connection failed. Check your connection string.');
        }
        else {
            console.log('🏠 Local MongoDB connection failed. Make sure MongoDB is running.');
        }
        console.log('⚠️  Server will continue without database connection');
    }
});
exports.default = connectDB;
