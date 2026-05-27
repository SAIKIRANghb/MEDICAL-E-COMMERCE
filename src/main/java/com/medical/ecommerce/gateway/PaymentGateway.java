package com.medical.ecommerce.gateway;

import com.medical.ecommerce.domain.payment.Payment;

/**
 * Interface for payment gateway integrations.
 * Currently used for mock payment processing.
 */
public interface PaymentGateway {
    /**
     * Process a payment and potentially modify its status.
     *
     * @param payment the payment to process
     * @return the processed payment (may have updated status)
     */
    Payment processPayment(Payment payment);
}
