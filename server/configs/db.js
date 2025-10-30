import mongoose from "mongoose";

const connectDB = async (retryCount = 0) => {
    const maxRetries = 5;
    const retryDelay = Math.pow(2, retryCount) * 1000; // Exponential backoff: 1s, 2s, 4s, 8s, 16s

    try {
        console.log(`Attempting to connect to database (attempt ${retryCount + 1}/${maxRetries + 1})...`);

        const connection = await mongoose.connect(`${process.env.MONGODB_URI}/hotel-booking`, {
            serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
            socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
            bufferCommands: false, // Disable mongoose buffering
        });

        mongoose.connection.on("connected", () => {
            console.log("✅ Database Connected Successfully");
        });

        mongoose.connection.on("error", (err) => {
            console.error("❌ Database connection error:", err);
        });

        mongoose.connection.on("disconnected", () => {
            console.log("⚠️ Database disconnected");
        });

        console.log("✅ Database connection established successfully");
        return connection;

    } catch (error) {
        console.error(`❌ Database connection failed (attempt ${retryCount + 1}):`, error.message);

        if (retryCount < maxRetries) {
            console.log(`⏳ Retrying database connection in ${retryDelay/1000} seconds...`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
            return connectDB(retryCount + 1);
        } else {
            console.error("❌ Max database connection retries reached. Please check your MongoDB connection string and network.");
            throw error;
        }
    }
}

export default connectDB;
