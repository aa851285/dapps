
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";

import { createServer } from "node:http";
import { Server } from "socket.io";

import messageRoutes from "./routes/messageRoutes.js";
import safetyRoutes from "./routes/safetyRoutes.js";
import { setupChatSocket } from "./sockets/chatSocket.js";

// Database
import connectDB from "./config/db.js";

// API Routes
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import photoRoutes from "./routes/photoRoutes.js";

import discoverRoutes from "./routes/discoverRoutes.js";

import adminRoutes from "./routes/adminRoutes.js";

import subscriptionRoutes from "./routes/subscriptionRoutes.js";

import billingRoutes from "./routes/billingRoutes.js";



import { stripeWebhook } from "./controllers/billingController.js";

import verificationRoutes from "./routes/verificationRoutes.js";
import { webhook as verificationWebhook } from "./controllers/verificationController.js";





// Environment Variables
dotenv.config();

const app = express();


const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
  },
});

app.set("io", io);

setupChatSocket(io);


// Security
app.disable("x-powered-by");
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);



// Stripe Identity webhook: needs the raw body for the signature check.
app.post(
  "/api/verification/webhook",
  rateLimit({ windowMs: 60 * 1000, limit: 120 }),
  express.raw({ type: "application/json", limit: "1mb" }),
  verificationWebhook
);

// Stripe checks the signature against the raw body, so this also comes first.
app.post(
  "/api/billing/webhook",
  express.raw({ type: "application/json", limit: "1mb" }),
  stripeWebhook
);





// Body Parsing
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Rate Limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

// Health Check
app.get("/api/health", (req, res) => {
  const connected =
    mongoose.connection.readyState === 1;

  res.status(connected ? 200 : 503).json({
    success: connected,
    website: "LastLink",
    message: connected
      ? "LastLink API is running"
      : "Database is disconnected",
    database: connected
      ? "connected"
      : "disconnected",
  });
});

// =============================
// LASTLINK API ROUTES
// =============================

// Authentication
app.use("/api/auth", authRoutes);

// Member Profiles
app.use("/api/profile", profileRoutes);

// Profile Photos
app.use("/api/photos", photoRoutes);

app.use("/api/discover", discoverRoutes);


app.use("/api/messages", messageRoutes);
app.use("/api/safety", safetyRoutes);


app.use("/api/admin", adminRoutes);


app.use("/api/subscription", subscriptionRoutes);


app.use("/api/billing", billingRoutes);



app.use("/api/verification", verificationRoutes);





// =============================
// 404 HANDLER
// Must remain AFTER all routes
// =============================
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
    path: req.originalUrl,
  });
});

// Server
const PORT = Number(process.env.PORT) || 3001;

async function startServer() {
  try {
    if (
      !process.env.MONGO_URI ||
      !process.env.JWT_SECRET ||
      process.env.JWT_SECRET.length < 32
    ) {
      throw new Error(
        "Missing MONGO_URI or secure JWT_SECRET."
      );
    }

    await connectDB();

    httpServer.listen(PORT, () => {
      console.log("=================================");
      console.log("LastLink Backend + Socket.IO");
      console.log("LastLink Backend Running");
      console.log(`Port: ${PORT}`);
      console.log(`http://localhost:${PORT}/api/health`);
      console.log("=================================");
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
