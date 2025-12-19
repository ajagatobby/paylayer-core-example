import { pay } from "@paylayer/core";
import type {
  ChargeInput,
  ChargeResult,
  SubscribeInput,
  SubscriptionResult,
  CheckoutInput,
  CheckoutResult,
} from "@paylayer/core";

export class PaymentService {
  async charge(input: ChargeInput): Promise<ChargeResult> {
    return await pay.charge(input);
  }

  async subscribe(input: SubscribeInput): Promise<SubscriptionResult> {
    return await pay.subscribe(input);
  }

  async checkout(input: CheckoutInput): Promise<CheckoutResult> {
    return await pay.checkout(input);
  }

  async portal(email: string): Promise<string> {
    return await pay.portal({ email });
  }

  async cancel(subscriptionId: string): Promise<SubscriptionResult> {
    return await pay.cancel(subscriptionId);
  }

  async pause(subscriptionId: string): Promise<SubscriptionResult> {
    return await pay.pause(subscriptionId);
  }

  async resume(subscriptionId: string): Promise<SubscriptionResult> {
    return await pay.resume(subscriptionId);
  }
}
