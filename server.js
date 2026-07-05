require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());
app.use(morgan("dev"));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use(limiter);

// -----------------------------
// In-memory storage
// -----------------------------
let users = [];
let traffic = [];

// -----------------------------
// Register
// -----------------------------
app.post("/api/register", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  const existing = users.find((u) => u.email === email);

  if (existing) {
    return res.status(400).json({
      message: "User already exists",
    });
  }

  users.push({
    email,
    password,
    verified: false,
  });

  res.json({
    success: true,
    message: "Registration successful",
  });
});

// -----------------------------
// Verify Email
// -----------------------------
app.post("/api/verify-email", (req, res) => {
  const { email } = req.body;

  const user = users.find((u) => u.email === email);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  user.verified = true;

  res.json({
    success: true,
    message: "Email verified successfully",
  });
});

// -----------------------------
// Login
// -----------------------------
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(
    (u) =>
      u.email === email &&
      u.password === password
  );

  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password",
    });
  }

  res.json({
    success: true,
    token: "demo-token-123456",
    user: {
      email: user.email,
    },
  });
});

// -----------------------------
// Traffic API
// -----------------------------
app.get("/api/traffic", (req, res) => {
  traffic.push({
    ip: req.ip,
    time: new Date().toLocaleString(),
    path: req.originalUrl,
    method: req.method,
  });

  res.json({
    success: true,
    stats: {
      totalRequests: traffic.length,
      totalUsers: users.length,
    },
    traffic,
  });
});

// -----------------------------
// Dashboard
// -----------------------------
app.get("/api/dashboard", (req, res) => {
  res.json({
    success: true,
    users: users.length,
    trafficRequests: traffic.length,
    ddosDetected: false,
  });
});

// -----------------------------
app.get("/", (req, res) => {
  res.send("DDoS Protection Backend Running...");
});

// -----------------------------
const server = app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});

server.on("error", (err) => {
  console.error("Server failed to start:");
  console.error(err);
});