import { webhook } from "@paylayer/core";
import type { Request } from "express";

export class WebhookService {
  async processWebhook(req: Request) {
    return await webhook.process(req);
  }

  registerEventHandlers() {
    webhook.onPaymentSuccess((event) => {
      console.log("✅ Payment Success:", {
        paymentId: event.paymentId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
      });
    });

    webhook.onPaymentFailed((event) => {
      console.log("❌ Payment Failed:", {
        paymentId: event.paymentId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
      });
    });

    webhook.onSubscriptionCreated((event) => {
      console.log("📦 Subscription Created:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
        providerResponse: event.providerResponse,
        metadata: event.metadata,
      });
    });

    webhook.onSubscriptionUpdated((event) => {
      console.log("🔄 Subscription Updated:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
        status: event.status,
        metadata: event.metadata,
      });
    });

    webhook.onSubscriptionDeleted((event) => {
      console.log("🗑️ Subscription Deleted:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
      });
    });

    webhook.onSubscriptionCancelled((event) => {
      console.log("🚫 Subscription Cancelled:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
      });
    });

    webhook.onSubscriptionPaused((event) => {
      console.log("⏸️ Subscription Paused:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
        status: event.status,
      });
    });

    webhook.onSubscriptionResumed((event) => {
      console.log("▶️ Subscription Resumed sss:", {
        subscriptionId: event.subscriptionId,
        amount: event.amount,
        currency: event.currency,
        email: event.email,
        provider: event.provider,
        status: event.status,
      });
    });
  }
}
