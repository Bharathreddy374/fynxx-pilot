const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");

const config = require("./config");
const errorHandler = require("./middleware/errorHandler");

// Routes
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const brandRoutes = require("./routes/brand.routes");
const cashbackRoutes = require("./routes/cashback.routes");
const walletRoutes = require("./routes/wallet.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

// ─── Ensure uploads dir exists ────────────────────────────
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// ─── Global middleware ────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(morgan(config.nodeEnv === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { success: false, message: "Too many requests, please try again later" },
});
app.use("/api/", limiter);

// ─── Static file serving for uploads ──────────────────────
app.use("/uploads", express.static(uploadsDir));

// ─── Health check ─────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Fynxx API is running", timestamp: new Date().toISOString() });
});

// ─── API Routes ───────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/brands", brandRoutes);
app.use("/api/cashbacks", cashbackRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/admin", adminRoutes);

// ─── 404 handler ──────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Error handler ────────────────────────────────────────
app.use(errorHandler);

// ─── Start server ─────────────────────────────────────────
app.listen(config.port, () => {
  console.log(`🚀 Fynxx API running on port ${config.port} [${config.nodeEnv}]`);
});

module.exports = app;
