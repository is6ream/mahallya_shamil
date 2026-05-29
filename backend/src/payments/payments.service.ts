import { Injectable } from '@nestjs/common';
import { PaymentMethod } from '../common/types';

interface CreatePaymentInput {
  amount: number;
  method: PaymentMethod;
}

interface PaymentResult {
  paymentId: string;
  paymentUrl: string;
  status: 'pending' | 'success';
}

@Injectable()
export class PaymentsService {
  async createPayment(input: CreatePaymentInput): Promise<PaymentResult> {
    const paymentId = `pay_${Date.now()}`;

    return {
      paymentId,
      paymentUrl: `/api/payments/mock/${paymentId}?amount=${input.amount}&method=${input.method}`,
      status: 'success',
    };
  }
}
