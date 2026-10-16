
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const connectDB = require("./config/db");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.disable("x-powered-by");


const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "https://fitmitt.netlify.app"
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));


app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "FITMIT" });
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/profile", require("./routes/profile"));
app.use("/api/feedback", require("./routes/feedback"));
app.use("/api/nutrition", require("./routes/nutrition"));
app.use("/api/orders", require("./routes/orders"));

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Set JWT_SECRET to a random string of at least 32 characters.");
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`FITMIT backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("FITMIT startup failed:", error.message);
  process.exit(1);
});
