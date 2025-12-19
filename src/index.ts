import express, { type Request, type Response } from "express";
import dotenv from "dotenv";
import paymentRoutes from "./routes/payment.routes.js";
import { WebhookService } from "./services/webhook.service.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 9000;

app.use((req: Request, res: Response, next) => {
  if (req.path === "/api/v1/webhooks/paylayer") {
    return next();
  }
  express.json()(req, res, next);
});

app.use(
  "/api/v1/webhooks/paylayer",
  express.raw({ type: "application/json" }),
  (req: Request, res: Response, next) => {
    if (Buffer.isBuffer(req.body)) {
      const rawBodyString = req.body.toString("utf8");
      (req as any).rawBody = rawBodyString;
      try {
        req.body = JSON.parse(rawBodyString);
      } catch {
        req.body = {};
      }
    }
    next();
  }
);

const webhookService = new WebhookService();
webhookService.registerEventHandlers();

app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/v1", paymentRoutes);

app.use((req: Request, res: Response) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`🚀 PayLayer Express server running on http://localhost:${PORT}`);
});
