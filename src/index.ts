import express, { type Request, type Response } from "express";
import cors from "cors";
import uploadFile from "./routes/upload.route.js"

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  console.log("server is healthy @ " , new Date().toISOString() );
  res.json({
    status: "ok",
    message: "Streaming Backend is running 🚀",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api",uploadFile)

export { app };
