import mongoose from 'mongoose';

/**
 * Connects to MongoDB Atlas using process.env.MONGO_URI.
 * Exits the process if MONGO_URI is missing or the connection fails,
 * ensuring the server only starts after a successful database connection.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.error('MongoDB connection error: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(
      `MongoDB connected (host: ${conn.connection.host}, database: ${conn.connection.name})`
    );
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
