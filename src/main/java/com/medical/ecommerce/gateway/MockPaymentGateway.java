package com.medical.ecommerce.gateway;

import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import org.springframework.stereotype.Component;

/**
 * Simple mock implementation of PaymentGateway that immediately marks the payment as completed.
 */
@Component
public class MockPaymentGateway implements PaymentGateway {
    @Override
    public Payment processPayment(Payment payment) {
        // In a real integration, external API calls would be made here.
        // For mock purposes, just set the status to COMPLETED.
        payment.setStatus(PaymentStatus.COMPLETED);
        return payment;
    }
}
