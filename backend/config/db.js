const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const options = {
      serverSelectionTimeoutMS: 30000, // 30 seconds timeout
      socketTimeoutMS: 45000, // 45 seconds socket timeout
      maxPoolSize: 10,
      minPoolSize: 2,
      retryWrites: true,
      retryReads: true,
      w: 'majority',
      appName: 'AI-Study'
    };

    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/ai-study", options);
    console.log("MongoDB Connected Successfully");
    
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    console.log("⚠️  Server will continue without MongoDB. Auth features may be limited.");
    // Don't exit - let server run without MongoDB
  }
};

module.exports = connectDB;
