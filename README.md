# PayLayer Express Examples

This Express application demonstrates how to use the PayLayer SDK for processing payments, managing subscriptions, and handling webhooks.

## Project Structure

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

### Architecture

- **Routes** (`src/routes/`) - Express route handlers that handle HTTP requests
- **Services** (`src/services/`) - Business logic layer that wraps the PayLayer SDK
  - `PaymentService` - Handles all payment operations (charge, subscribe, checkout, portal, subscription management)
  - `WebhookService` - Handles webhook processing and event handler registration

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set your payment provider credentials:
   - Set `PAYLAYER_PROVIDER` to your provider (stripe, paddle, paypal, lemonsqueezy, polar, or mock)
   - Add provider-specific API keys and webhook secrets

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:9000` (or the port specified in `PORT` environment variable)

## Available Endpoints

### Health Check

- `GET /health` - Check if the server is running

### Webhooks

- `POST /api/v1/webhooks/paylayer` - Webhook endpoint for payment providers

### Payment Endpoints

#### One-Time Payments

- `POST /api/v1/charge` - Create a one-time payment charge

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

#### Subscriptions

- `POST /api/v1/subscriptions` - Create a subscription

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

- `POST /api/v1/subscriptions/:id/cancel` - Cancel a subscription
- `POST /api/v1/subscriptions/:id/pause` - Pause a subscription
- `POST /api/v1/subscriptions/:id/resume` - Resume a paused subscription

#### Checkout Sessions

- `POST /api/v1/checkout` - Create a checkout session (payment link)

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

#### Billing Portal

- `POST /api/v1/portal` - Generate billing portal URL

  **Request Body:**

  ```json
  {
    "email": "customer@example.com"
  }
  ```

## Service Layer

### PaymentService

The `PaymentService` class wraps the PayLayer SDK and provides a clean interface for payment operations:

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

### WebhookService

The `WebhookService` class handles webhook processing and registers event handlers:

```typescript
import { WebhookService } from "./services/webhook.service";

const webhookService = new WebhookService();

// Register all event handlers
webhookService.registerEventHandlers();

// Process incoming webhook
const result = await webhookService.processWebhook(req);
```

**Registered Event Handlers:**

- `onPaymentSuccess` - Handles successful payments
- `onPaymentFailed` - Handles failed payments
- `onSubscriptionCreated` - Handles subscription creation
- `onSubscriptionUpdated` - Handles subscription updates
- `onSubscriptionDeleted` - Handles subscription deletion
- `onSubscriptionCancelled` - Handles subscription cancellation
- `onSubscriptionPaused` - Handles subscription pauses
- `onSubscriptionResumed` - Handles subscription resumption

All event handlers log to the console. You can modify `webhook.service.ts` to add your own business logic (database updates, email notifications, etc.).

## Webhook Configuration

1. **Event handlers are registered** automatically when the server starts (see `src/index.ts`)

2. **Configure webhook URL in your provider dashboard:**
   - **Stripe**: `https://yourdomain.com/api/v1/webhooks/paylayer`
   - **Paddle**: `https://yourdomain.com/api/v1/webhooks/paylayer`
   - **PayPal**: `https://yourdomain.com/api/v1/webhooks/paylayer`
   - **Lemon Squeezy**: `https://yourdomain.com/api/v1/webhooks/paylayer`
   - **Polar**: `https://yourdomain.com/api/v1/webhooks/paylayer`

3. **For local development**, use a tool like [ngrok](https://ngrok.com/) to expose your local server:
   ```bash
   ngrok http 9000
   ```
   Then use the ngrok URL in your provider's webhook configuration (e.g., `https://your-ngrok-url.ngrok.io/api/v1/webhooks/paylayer`)

## Testing

### Using cURL

**Health Check:**

```bash
curl http://localhost:9000/health
```

**Create a charge:**

```bash
curl -X POST http://localhost:9000/api/v1/charge \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 29.99,
    "currency": "USD",
    "email": "test@example.com"
  }'
```

**Create a subscription:**

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "plan": "pro-monthly",
    "currency": "USD",
    "email": "test@example.com"
  }'
```

**Create a checkout session:**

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

**Generate billing portal URL:**

```bash
curl -X POST http://localhost:9000/api/v1/portal \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Cancel a subscription:**

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/cancel
```

**Pause a subscription:**

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/pause
```

**Resume a subscription:**

```bash
curl -X POST http://localhost:9000/api/v1/subscriptions/sub_1234567890/resume
```

## Development

- **Development mode** (with hot reload): `npm run dev`
- **Build**: `npm run build`
- **Production**: `npm start`

## Notes

- The webhook endpoint uses raw body parsing for signature verification
- Event handlers are registered when the server starts
- All webhook events are logged to the console for debugging
- The mock provider is useful for testing without real payment credentials
- Default port is `9000` (configurable via `PORT` environment variable)
