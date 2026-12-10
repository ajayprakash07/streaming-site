import express, { type Request, type Response } from "express";
import cors from "cors";
import uploadRouteFile from "./routes/upload.route.js"
import componentRoutes from "./routes/component.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  const timestamp = new Date().toISOString();
  console.log("server is healthy @ ", timestamp);

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Health</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-family: Arial, Helvetica, sans-serif;
          text-align: center;
        }
        h1 {
          font-size: 3.5rem;
          margin: 0 0 12px 0;
        }
        p {
          font-size: 1.5rem;
          margin: 0;
        }
      </style>
    </head>
    <body>
      <h1>server is healthy</h1>
      <p>${timestamp}</p>
    </body>
    </html>
  `;

  res.status(200).type("html").send(html);
});

app.use("/api",uploadRouteFile);
app.use("/api/component",componentRoutes);

app.use("/pvt_bcknd/videos", express.static("videos/processed"));

export { app };
