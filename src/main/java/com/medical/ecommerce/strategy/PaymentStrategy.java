package com.medical.ecommerce.strategy;

import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentMethod;

public interface PaymentStrategy {
    PaymentMethod getSupportedMethod();

    Payment process(Payment payment);
}
