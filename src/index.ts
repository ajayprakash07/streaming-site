import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import uploadRouteFile from "./routes/upload.route.js";
import componentRoutes from "./routes/component.routes.js";
import authRouter from "./routes/auth.routes.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { ApiError } from "./utils/ApiError.js";

const app = express();

app.set("trust proxy", 1);

const allowedOrigins = (
  process.env.CORS_ORIGIN || "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin) ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  const now = new Date();
  const uptime = Math.round(process.uptime());

  const rows: [string, string][] = [
    ["status", "ok"],
    ["time", now.toISOString()],
    ["uptime", `${uptime}s`],
  ];

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Health</title>
  <style>
    :root {
      --paper: #f3eee4;
      --ink: #1d1b18;
      --muted: #8a8277;
      --green: #2f6b3f;
      color-scheme: light dark;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --paper: #161815;
        --ink: #ece6d8;
        --muted: #7d766a;
        --green: #86c696;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: var(--paper);
      color: var(--ink);
      display: flex;
      align-items: flex-end;
      padding: clamp(24px, 6vw, 72px);
      border-top: 10px solid var(--green);
    }
    main { width: 100%; max-width: 640px; }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-weight: 400;
      font-size: clamp(5rem, 22vw, 11rem);
      line-height: 0.85;
      letter-spacing: -0.04em;
      margin: 0 0 40px;
    }
    h1 em { color: var(--green); }
    dl {
      margin: 0;
      font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      font-size: 0.9rem;
    }
    .row {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 0;
      border-top: 1px solid var(--muted);
    }
    .row:last-child { border-bottom: 1px solid var(--muted); }
    dt { color: var(--muted); }
    dd { margin: 0; text-align: right; }
    .row:first-child dd { color: var(--green); }
  </style>
</head>
<body>
  <main>
    <h1>All<br /><em>good.</em></h1>
    <dl>
      ${rows
        .map(([k, v]) => `<div class="row"><dt>${k}</dt><dd>${v}</dd></div>`)
        .join("\n      ")}
    </dl>
  </main>
</body>
</html>`;

  res.set("Cache-Control", "no-store");
  res.status(200).type("html").send(html);
});

app.use("/auth", authRouter);
app.use("/api", uploadRouteFile);
app.use("/api/component", componentRoutes);

app.use("/pvt_bcknd/videos", authMiddleware, express.static("videos/processed"));

// Global JSON error handler for ApiError / Multer / unexpected errors
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
      data: null,
    });
  }

  const message = err instanceof Error ? err.message : "Internal server error";
  const statusCode =
    typeof err === "object" &&
    err !== null &&
    "statusCode" in err &&
    typeof (err as { statusCode: unknown }).statusCode === "number"
      ? (err as { statusCode: number }).statusCode
      : 500;

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    data: null,
  });
});

export { app };
