import express, { type Request, type Response } from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "Streaming Backend is running 🚀",
    timestamp: new Date().toISOString(),
  });
});

export { app };
