import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/openseat';

async function connect(uri, label) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
  console.log(`[db] connected (${label})`);
}

async function startLocalMongo() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const dataDir = path.resolve(rootDir, process.env.MONGO_DB_PATH || '.mongo-data');
  fs.mkdirSync(dataDir, { recursive: true });

  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath: dataDir,
      storageEngine: 'wiredTiger',
    },
  });

  const uri = mongod.getUri('openseat');
  await connect(uri, 'local MongoDB with persistent storage');
  console.log('[db] data directory:', dataDir);
  return mongod;
}

/**
 * Connects to MongoDB using MONGO_URI (defaults to a local mongod on port 27017).
 * In development, if that MongoDB is not running, it starts a real local mongod
 * managed by mongodb-memory-server with WiredTiger persistence on disk.
 * Set USE_MEMORY_DB=false to disable the fallback, or MONGO_DB_PATH to change the data directory.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || DEFAULT_URI;
  const allowLocalMongo = process.env.USE_MEMORY_DB !== 'false' && process.env.NODE_ENV !== 'production';

  try {
    await connect(uri, uri);
    return null;
  } catch (err) {
    if (!allowLocalMongo) {
      console.error(`[db] could not connect to ${uri}`);
      throw err;
    }
    console.warn('[db] MongoDB at MONGO_URI not reachable — starting a local MongoDB instance…');
    return startLocalMongo();
  }
}
