# 💳 PayLayer Express Examples

> A comprehensive Express.js application demonstrating how to use the PayLayer SDK for processing payments, managing subscriptions, and handling webhooks.

---

## 📑 Table of Contents

- [📁 Project Structure](#project-structure)
- [🏗️ Architecture](#architecture)
- [⚙️ Setup](#setup)
- [🌐 Available Endpoints](#available-endpoints)
- [🔧 Service Layer](#service-layer)
- [🔔 Webhook Configuration](#webhook-configuration)
- [🧪 Testing](#testing)
- [💻 Development](#development)
- [📝 Notes](#notes)

---

## 📁 Project Structure

The project uses a clean service layer architecture:

```
src/
├── index.ts                 # Express app setup, middleware, and route mounting
├── routes/
│   └── payment.routes.ts    # Payment and subscription route handlers
└── services/
    ├── payment.service.ts   # Payment service wrapping PayLayer SDK
    └── webhook.service.ts   # Webhook service with event handlers
```

---

## 🏗️ Architecture

### Overview

This application follows a layered architecture pattern:

| Layer        | Location        | Responsibility                                   |
| ------------ | --------------- | ------------------------------------------------ |
| **Routes**   | `src/routes/`   | Express route handlers that handle HTTP requests |
| **Services** | `src/services/` | Business logic layer that wraps the PayLayer SDK |

### Service Components

- **`PaymentService`** 💰 — Handles all payment operations (charge, subscribe, checkout, portal, subscription management)
- **`WebhookService`** 🔔 — Handles webhook processing and event handler registration

---

## ⚙️ Setup

### Step 1: 📦 Install Dependencies

```bash
npm install
```

### Step 2: 🔐 Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set your payment provider credentials:

- Set `PAYLAYER_PROVIDER` to your provider:
  - `stripe` 💳
  - `paddle` 🚣
  - `paypal` 🔵
  - `lemonsqueezy` 🍋
  - `polar` ❄️
  - `mock` 🧪 (for testing)
- Add provider-specific API keys and webhook secrets

### Step 3: 🚀 Run the Development Server

```bash
npm run dev
```

The server will start on `http://localhost:9000` (or the port specified in the `PORT` environment variable).

---

## 🌐 Available Endpoints

### 💚 Health Check

| Method | Endpoint  | Description                    |
| ------ | --------- | ------------------------------ |
| `GET`  | `/health` | Check if the server is running |

**Example Request:**

```bash
curl http://localhost:9000/health
```

---

### 🔔 Webhooks

| Method | Endpoint                    | Description                            |
| ------ | --------------------------- | -------------------------------------- |
| `POST` | `/api/v1/webhooks/paylayer` | Webhook endpoint for payment providers |

---

### 💳 Payment Endpoints

#### 💰 One-Time Payments

**`POST /api/v1/charge`**

Create a one-time payment charge.

**Request Body:**

```json
{
  "amount": 29.99,
  "currency": "USD",
  "email": "customer@example.com",
  "priceId": "optional_price_id",
  "productId": "optional_product_id",
  "successUrl": "https://yourapp.com/success",
  "cancelUrl": "https://yourapp.com/cancel",
  "metadata": {}
}
```

**Parameters:**

| Parameter    | Type     | Required | Description                           |
| ------------ | -------- | -------- | ------------------------------------- |
| `amount`     | `number` | Yes      | Payment amount                        |
| `currency`   | `string` | Yes      | Currency code (e.g., "USD", "EUR")    |
| `email`      | `string` | Yes      | Customer email address                |
| `priceId`    | `string` | No       | Optional price ID from provider       |
| `productId`  | `string` | No       | Optional product ID from provider     |
| `successUrl` | `string` | No       | Redirect URL after successful payment |
| `cancelUrl`  | `string` | No       | Redirect URL if payment is cancelled  |
| `metadata`   | `object` | No       | Additional metadata object            |

---

#### 🔄 Subscriptions

**`POST /api/v1/subscriptions`**

Create a new subscription.

**Request Body:**

```json
{
  "plan": "pro-monthly",
  "currency": "USD",
  "email": "customer@example.com",
  "successUrl": "https://yourapp.com/success",
  "cancelUrl": "https://yourapp.com/cancel",
  "metadata": {}
}
```

**Parameters:**

| Parameter    | Type     | Required | Description                                |
| ------------ | -------- | -------- | ------------------------------------------ |
| `plan`       | `string` | Yes      | Subscription plan identifier               |
| `currency`   | `string` | Yes      | Currency code (e.g., "USD", "EUR")         |
| `email`      | `string` | Yes      | Customer email address                     |
| `successUrl` | `string` | No       | Redirect URL after successful subscription |
| `cancelUrl`  | `string` | No       | Redirect URL if subscription is cancelled  |
| `metadata`   | `object` | No       | Additional metadata object                 |

**Subscription Management Endpoints:**

| Method | Endpoint                           | Description                     |
| ------ | ---------------------------------- | ------------------------------- |
| `POST` | `/api/v1/subscriptions/:id/cancel` | ❌ Cancel a subscription        |
| `POST` | `/api/v1/subscriptions/:id/pause`  | ⏸️ Pause a subscription         |
| `POST` | `/api/v1/subscriptions/:id/resume` | ▶️ Resume a paused subscription |

---

#### 🛒 Checkout Sessions

**`POST /api/v1/checkout`**

Create a checkout session (payment link).

**Request Body:**

```json
{
  "amount": 29.99,
  "plan": "optional_plan_id",
  "currency": "USD",
  "email": "customer@example.com",
  "successUrl": "https://yourapp.com/success",
  "cancelUrl": "https://yourapp.com/cancel"
}
```

**Parameters:**

| Parameter    | Type     | Required    | Description                            |
| ------------ | -------- | ----------- | -------------------------------------- |
| `amount`     | `number` | Conditional | Payment amount (required if no plan)   |
| `plan`       | `string` | Conditional | Plan ID (required if no amount)        |
| `currency`   | `string` | Yes         | Currency code (e.g., "USD", "EUR")     |
| `email`      | `string` | Yes         | Customer email address                 |
| `successUrl` | `string` | No          | Redirect URL after successful checkout |
| `cancelUrl`  | `string` | No          | Redirect URL if checkout is cancelled  |

---

#### 🏢 Billing Portal

**`POST /api/v1/portal`**

Generate a billing portal URL for customer self-service.

**Request Body:**

```json
{
  "email": "customer@example.com"
}
```

**Parameters:**

| Parameter | Type     | Required | Description            |
| --------- | -------- | -------- | ---------------------- |
| `email`   | `string` | Yes      | Customer email address |

---

## 🔧 Service Layer

### 💰 PaymentService

The `PaymentService` class wraps the PayLayer SDK and provides a clean interface for payment operations.

**Usage Example:**

```typescript
import { PaymentService } from "./services/payment.service";

const paymentService = new PaymentService();

// Charge a customer
const charge = await paymentService.charge({
  amount: 29.99,
  currency: "USD",
  email: "customer@example.com",
});

// Create subscription
const subscription = await paymentService.subscribe({
  plan: "pro-monthly",
  currency: "USD",
  email: "customer@example.com",
});

// Generate billing portal URL
const portalUrl = await paymentService.portal("customer@example.com");
```

**Available Methods:**

- `charge()` 💳 — Create a one-time payment
- `subscribe()` 🔄 — Create a subscription
- `checkout()` 🛒 — Create a checkout session
- `portal()` 🏢 — Generate billing portal URL
- `cancelSubscription()` ❌ — Cancel a subscription
- `pauseSubscription()` ⏸️ — Pause a subscription
- `resumeSubscription()` ▶️ — Resume a paused subscription

---

### 🔔 WebhookService

The `WebhookService` class handles webhook processing and registers event handlers.

**Usage Example:**

```typescript
import { WebhookService } from "./services/webhook.service";

const webhookService = new WebhookService();

// Register all event handlers
webhookService.registerEventHandlers();

// Process incoming webhook
const result = await webhookService.processWebhook(req);
```

**Registered Event Handlers:**

| Handler                   | Event                    | Description                          |
| ------------------------- | ------------------------ | ------------------------------------ |
| `onPaymentSuccess`        | `payment.success`        | ✅ Handles successful payments       |
| `onPaymentFailed`         | `payment.failed`         | ❌ Handles failed payments           |
| `onSubscriptionCreated`   | `subscription.created`   | 🆕 Handles subscription creation     |
| `onSubscriptionUpdated`   | `subscription.updated`   | 🔄 Handles subscription updates      |
| `onSubscriptionDeleted`   | `subscription.deleted`   | 🗑️ Handles subscription deletion     |
| `onSubscriptionCancelled` | `subscription.cancelled` | ❌ Handles subscription cancellation |
| `onSubscriptionPaused`    | `subscription.paused`    | ⏸️ Handles subscription pauses       |
| `onSubscriptionResumed`   | `subscription.resumed`   | ▶️ Handles subscription resumption   |

> **💡 Note:** All event handlers log to the console by default. You can modify `webhook.service.ts` to add your own business logic (database updates, email notifications, etc.).

---

## 🔔 Webhook Configuration

### Step 1: ✅ Event Handler Registration

Event handlers are registered automatically when the server starts (see `src/index.ts`). No additional configuration is required.

### Step 2: ⚙️ Configure Webhook URL in Provider Dashboard

Configure the following webhook URL in your payment provider dashboard:

```
https://yourdomain.com/api/v1/webhooks/paylayer
```

**Supported Providers:**

- **Stripe** 💳 — Dashboard → Developers → Webhooks
- **Paddle** 🚣 — Dashboard → Developer Tools → Notifications
- **PayPal** 🔵 — Dashboard → Apps & Credentials → Webhooks
- **Lemon Squeezy** 🍋 — Dashboard → Settings → Webhooks
- **Polar** ❄️ — Dashboard → Settings → Webhooks

### Step 3: 🛠️ Local Development Setup

For local development, use a tool like [ngrok](https://ngrok.com/) to expose your local server:

```bash
ngrok http 9000
```

Then use the ngrok URL in your provider's webhook configuration:

```
https://your-ngrok-url.ngrok.io/api/v1/webhooks/paylayer
```

---

## 🧪 Testing

### Using cURL

#### 💚 Health Check

```bash
curl http://localhost:9000/health
```

#### 💳 Create a Charge

```bash
curl -X POST http://localhost:9000/api/v1/charge \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 29.99,
    "currency": "USD",
    "email": "test@example.com"
  }'
```

#### 🔄 Create a Subscription

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "plan": "pro-monthly",
    "currency": "USD",
    "email": "test@example.com"
  }'
```

#### 🛒 Create a Checkout Session

```bash
curl -X POST http://localhost:9000/api/v1/checkout \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 29.99,
    "currency": "USD",
    "email": "test@example.com",
    "successUrl": "http://localhost:9000/success",
    "cancelUrl": "http://localhost:9000/cancel"
  }'
```

#### 🏢 Generate Billing Portal URL

```bash
curl -X POST http://localhost:9000/api/v1/portal \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

#### ❌ Cancel a Subscription

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/cancel
```

#### ⏸️ Pause a Subscription

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/pause
```

#### ▶️ Resume a Subscription

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/resume
```

---

## 💻 Development

### 📜 Available Scripts

| Command         | Description                                 |
| --------------- | ------------------------------------------- |
| `npm run dev`   | 🚀 Start development server with hot reload |
| `npm run build` | 🏗️ Build the application for production     |
| `npm start`     | 🎯 Start the production server              |

### Development Workflow

1. **🚀 Development Mode** (with hot reload):

   ```bash
   npm run dev
   ```

2. **🏗️ Build for Production**:

   ```bash
   npm run build
   ```

3. **🎯 Run Production Build**:
   ```bash
   npm start
   ```

---

## 📝 Notes

### ⚠️ Important Information

- **🔐 Webhook Signature Verification** — The webhook endpoint uses raw body parsing for signature verification
- **✅ Event Handler Registration** — Event handlers are registered automatically when the server starts
- **🐛 Debugging** — All webhook events are logged to the console for debugging purposes
- **🧪 Mock Provider** — The mock provider is useful for testing without real payment credentials
- **🔌 Port Configuration** — Default port is `9000`, configurable via `PORT` environment variable

### 🔑 Environment Variables

Make sure to set the following environment variables in your `.env` file:

- `PAYLAYER_PROVIDER` — Payment provider name
- Provider-specific API keys (e.g., `STRIPE_SECRET_KEY`, `PADDLE_API_KEY`)
- `WEBHOOK_SECRET` — Webhook signature verification secret

---

## 📄 License

This example application is part of the PayLayer SDK examples.
