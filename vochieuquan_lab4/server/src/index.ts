import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { testCaseRouter } from "./routes/testcase.routes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Request logger for debugging
app.use((req: Request, _res: Response, next: NextFunction) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get("/api/health", (_req: Request, res: Response) => {
  return res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/testcases", testCaseRouter);

// 404 Handler
app.use((_req: Request, res: Response) => {
  return res.status(404).json({ error: "Route not found" });
});

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled Server Error:", err);
  return res.status(500).json({ error: "Internal server error" });
});

// Start Server if executed directly
if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`🚀 AISM QA Hub Server is running at http://localhost:${PORT}`);
    console.log(`📋 TestCases API: http://localhost:${PORT}/api/testcases`);
  });
}

export default app;
