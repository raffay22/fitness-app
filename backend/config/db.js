const mongoose = require('mongoose');

/**
 * Build a MongoDB URI from env vars.
 * Prefer MONGO_URI if set; otherwise use MONGO_USER + MONGO_PASSWORD + MONGO_CLUSTER.
 */
const getMongoUri = () => {
  if (process.env.MONGO_URI) {
    return process.env.MONGO_URI;
  }

  const user = process.env.MONGO_USER;
  const password = process.env.MONGO_PASSWORD;
  const cluster = process.env.MONGO_CLUSTER;
  const dbName = process.env.MONGO_DB || 'fitness-tracker';

  if (!user || !password || !cluster) {
    return null;
  }

  const encodedUser = encodeURIComponent(user);
  const encodedPassword = encodeURIComponent(password);

  return `mongodb+srv://${encodedUser}:${encodedPassword}@${cluster}/${dbName}?retryWrites=true&w=majority`;
};

/**
 * Open the MongoDB connection used by every model.
 * Fails once with a clear message when credentials/URI are missing.
 */
const connectDB = async () => {
  const uri = getMongoUri();

  if (!uri) {
    throw new Error(
      'MongoDB is not configured. Set MONGO_USER, MONGO_PASSWORD, and MONGO_CLUSTER in backend/.env (or provide MONGO_URI).'
    );
  }

  mongoose.set('bufferTimeoutMS', 20000);

  const connection = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 20000,
    socketTimeoutMS: 45000,
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Will try to reconnect automatically.');
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);
};

module.exports = connectDB;
