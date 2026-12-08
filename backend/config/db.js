
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    const connection = await mongoose.connect(
      process.env.MONGO_URI,
      {
        serverSelectionTimeoutMS: 10000,
      }
    );

    console.log("================================");
    console.log("✅ LastLink MongoDB Connected");
    console.log(`Host: ${connection.connection.host}`);
    console.log(`Database: ${connection.connection.name}`);
    console.log("================================");

    return connection;
  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error(`Error: ${error.message}`);

    process.exit(1);
  }
};

export default connectDB;
