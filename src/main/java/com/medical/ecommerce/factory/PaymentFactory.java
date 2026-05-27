package com.medical.ecommerce.factory;

import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentMethod;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import org.springframework.stereotype.Component;

@Component
public class PaymentFactory {

    public Payment createPendingPayment(Order order, PaymentMethod method) {
        return Payment.builder()
                .order(order)
                .amount(order.getTotalAmount())
                .method(method)
                .status(PaymentStatus.PENDING)
                .build();
    }
}
