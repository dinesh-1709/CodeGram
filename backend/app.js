import express from "express"
import connectDB from "./config/db.js"
import cors from "cors"
import dotenv from "dotenv"
import authRoutes from "./routes/user.route.js"
import postRoutes from "./routes/post.route.js"
import cookieParser from "cookie-parser"

dotenv.config()
const app = express()
connectDB()

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:8080",
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps or curl)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // fallback allow during local dev
      }
    },
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(cookieParser())

app.use("/api/auth", authRoutes)
app.use("/api/post", postRoutes)

app.get("/", (req, res) => {
  res.send("CodeGram API is running");
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

const PORT = process.env.PORT || 8000 
app.listen(PORT, () => {
    console.log(`Server Connected on port ${PORT}`)
})