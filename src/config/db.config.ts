import mongoose from 'mongoose';
import dotenv from 'dotenv';
import config from './environment.config';

dotenv.config();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const getDbStatus = () => {
  return {
    readyState: mongoose.connection.readyState, // 0=disconnected,1=connected,2=connecting,3=disconnecting
    dbName: mongoose.connection.db?.databaseName || config.DB_NAME,
    host: mongoose.connection.host,
    port: mongoose.connection.port,
  };
};

const connectDB = async () => {
  let mongoURI: string;
  const isCosmosDB = config.MONGO_URI?.includes('cosmos.azure.com') || !!config.AZURE_COSMOS_DB_CONNECTION_STRING;

  if (config.AZURE_COSMOS_DB_CONNECTION_STRING) {
    mongoURI = config.AZURE_COSMOS_DB_CONNECTION_STRING;
    console.log('🌐 Connecting to Azure Cosmos DB...');
  } else if (config.MONGO_URI) {
    mongoURI = config.MONGO_URI;
    if (isCosmosDB) console.log('🌐 Connecting to Azure Cosmos DB...');
    else {
      console.log('🔧 Connecting to MongoDB...');
      if (mongoURI.includes('localhost') || mongoURI.includes('127.0.0.1')) {
        console.log(`   📍 Local MongoDB: ${mongoURI}`);
        console.log(`   💾 Database: ${config.DB_NAME}`);
      }
    }
  } else {
    mongoURI = 'mongodb://127.0.0.1:27017';
    console.log('🏠 Connecting to local MongoDB...');
    console.log(`   📍 Connection: ${mongoURI}`);
    console.log(`   💾 Database: ${config.DB_NAME}`);
  }

  const connectionOptions: any = { dbName: config.DB_NAME };

  // Add Azure Cosmos DB specific options
  if (isCosmosDB) {
    connectionOptions.retryWrites = false;
    connectionOptions.maxPoolSize = 10;
    connectionOptions.serverSelectionTimeoutMS = 30000;
    connectionOptions.socketTimeoutMS = 45000;
    connectionOptions.connectTimeoutMS = 30000;
    connectionOptions.heartbeatFrequencyMS = 10000;
    connectionOptions.tls = true;
    connectionOptions.tlsInsecure = false;
    connectionOptions.authSource = 'admin';
    console.log('🌐 Using Azure Cosmos DB connection options');
    console.log('🔍 Connection string preview:', mongoURI.replace(/:[^:@]+@/, ':****@'));
  }

  // In Azure/Cosmos, transient disconnects happen. Retry a few times on startup.
  const maxRetries = process.env.NODE_ENV === 'production' ? 8 : 2;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await mongoose.connect(mongoURI, connectionOptions);
      if (isCosmosDB) {
        console.log(`✅ Azure Cosmos DB connected successfully to database: ${connectionOptions.dbName}`);
      } else {
        const dbInfo = mongoose.connection;
        console.log(`✅ MongoDB connected successfully!`);
        console.log(`   📊 Database: ${connectionOptions.dbName}`);
        console.log(`   🖥️  Host: ${dbInfo.host || 'localhost'}`);
        console.log(`   🔌 Port: ${dbInfo.port || 27017}`);
        console.log(`   📝 Ready State: ${dbInfo.readyState === 1 ? 'Connected' : dbInfo.readyState}`);
        console.log(`   💡 All registration data will be saved here`);
      }
      break;
    } catch (err: any) {
      console.error(`❌ Database connection attempt ${attempt}/${maxRetries} failed:`, err?.message || err);
      if (attempt === maxRetries) {
        console.log('⚠️  Server will continue without database connection');
        break;
      }
      // Exponential backoff (1s, 2s, 4s, ...)
      const delayMs = Math.min(30000, 1000 * Math.pow(2, attempt - 1));
      console.log(`⏳ Retrying database connection in ${delayMs}ms...`);
      await sleep(delayMs);
    }
  }

  // Log state changes (useful in Azure logstream)
  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️ MongoDB disconnected:', getDbStatus());
  });
  mongoose.connection.on('reconnected', () => {
    console.log('✅ MongoDB reconnected:', getDbStatus());
  });
  mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error event:', err);
  });
};

export default connectDB;
