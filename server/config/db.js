const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/tractor_fleet', {
      // Mongoose 6+ handles these options automatically
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Fallback message for development without MongoDB
    console.log('Running with in-memory fallback. Install MongoDB for persistence.');
    return null;
  }
};

module.exports = connectDB;
