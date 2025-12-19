import { Router, type Request, type Response } from "express";
import { PaymentService } from "../services/payment.service.js";
import { WebhookService } from "../services/webhook.service.js";

const router = Router();
const paymentService = new PaymentService();
const webhookService = new WebhookService();

router.post("/webhooks/paylayer", async (req: Request, res: Response) => {
  try {
    const result = await webhookService.processWebhook(req);
    res.status(result.status).json(result.body);
  } catch (error: any) {
    console.error("Webhook error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

router.post("/charge", async (req: Request, res: Response) => {
  try {
    const {
      amount,
      priceId,
      productId,
      currency,
      email,
      successUrl,
      cancelUrl,
      metadata,
    } = req.body;
    const result = await paymentService.charge({
      amount,
      priceId,
      productId,
      currency,
      email,
      successUrl,
      cancelUrl,
      metadata,
    });
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Internal server error" });
  }
});

router.post("/subscriptions", async (req: Request, res: Response) => {
  try {
    const { plan, currency, email, successUrl, cancelUrl, metadata } = req.body;
    const result = await paymentService.subscribe({
      plan,
      currency,
      email,
      successUrl,
      cancelUrl,
      metadata,
    });
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Internal server error" });
  }
});

router.post("/checkout", async (req: Request, res: Response) => {
  try {
    const { amount, plan, currency, email, successUrl, cancelUrl } = req.body;
    const result = await paymentService.checkout({
      amount,
      plan,
      currency,
      email,
      successUrl,
      cancelUrl,
    });
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Internal server error" });
  }
});

router.post("/portal", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const url = await paymentService.portal(email);
    res.json({ url });
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Internal server error" });
  }
});

router.post(
  "/subscriptions/:id/cancel",
  async (req: Request, res: Response) => {
    console.log("req.params", req.params);
    try {
      const result = await paymentService.cancel(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Internal server error" });
    }
  }
);

router.post("/subscriptions/:id/pause", async (req: Request, res: Response) => {
  try {
    const result = await paymentService.pause(req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message || "Internal server error" });
  }
});

router.post(
  "/subscriptions/:id/resume",
  async (req: Request, res: Response) => {
    try {
      const result = await paymentService.resume(req.params.id);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message || "Internal server error" });
    }
  }
);

export default router;
