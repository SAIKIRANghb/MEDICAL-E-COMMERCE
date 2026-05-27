package com.medical.ecommerce.strategy;

import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentMethod;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import org.springframework.stereotype.Component;

@Component
public class RazorpayPaymentStrategy implements PaymentStrategy {

    @Override
    public PaymentMethod getSupportedMethod() {
        return PaymentMethod.RAZORPAY;
    }

    @Override
    public Payment process(Payment payment) {
        // Replace with Razorpay SDK/API integration when credentials are available.
        payment.setStatus(PaymentStatus.COMPLETED);
        return payment;
    }
}
