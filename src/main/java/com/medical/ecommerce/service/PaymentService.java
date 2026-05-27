package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.common.OrderStatus;
import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.dto.PaymentRequestDto;
import com.medical.ecommerce.dto.PaymentResponseDto;
import com.medical.ecommerce.factory.PaymentFactory;
import com.medical.ecommerce.repository.OrderRepository;
import com.medical.ecommerce.repository.PaymentRepository;
import com.medical.ecommerce.strategy.PaymentStrategyRegistry;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import com.medical.ecommerce.domain.user.User;

/**
 * Service handling payment initiation and status retrieval with ownership checks.
 */

@Service
@RequiredArgsConstructor
public class PaymentService {

    private static final long DEFAULT_POLL_TIMEOUT_SECONDS = 30;
    private static final long DEFAULT_POLL_INTERVAL_MILLIS = 1000;
    private static final long MAX_POLL_TIMEOUT_SECONDS = 60;
    private static final long MIN_POLL_INTERVAL_MILLIS = 250;
    private static final long MAX_POLL_INTERVAL_MILLIS = 5000;

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final UserService userService;
    private final PaymentFactory paymentFactory;
    private final PaymentStrategyRegistry paymentStrategyRegistry;

    @Transactional
    public PaymentResponseDto initiatePayment(PaymentRequestDto request) {
        Order order = getOwnedOrder(request.getOrderReference());
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new IllegalArgumentException("Payment can only be initiated for a pending order");
        }
        if (order.getShippingAddress() == null) {
            throw new IllegalArgumentException("Select a delivery address before payment");
        }
        if (paymentRepository.existsByOrderId(order.getId())) {
            return PaymentResponseDto.from(getPaymentByOrderId(order.getId()));
        }

        Payment payment = paymentFactory.createPendingPayment(order, request.getMethod());
        payment = paymentStrategyRegistry.getStrategy(request.getMethod()).process(payment);
        payment = paymentRepository.save(payment);
        if (payment.getStatus() == PaymentStatus.COMPLETED) {
            order.setStatus(OrderStatus.CONFIRMED);
            orderRepository.save(order);
        }
        return PaymentResponseDto.from(payment);
    }

    public PaymentResponseDto getPaymentStatus(String orderReference) {
        Order order = getOwnedOrder(orderReference);
        Payment payment = getPaymentByOrderId(order.getId());
        return PaymentResponseDto.from(payment);
    }

    /**
     * Polls the payment status until it reaches a terminal state or timeout.
     */
    public PaymentResponseDto waitForPaymentCompletion(String orderReference) {
        return waitForPaymentCompletion(orderReference, DEFAULT_POLL_TIMEOUT_SECONDS, DEFAULT_POLL_INTERVAL_MILLIS);
    }

    /**
     * Polls the payment status until it reaches a terminal state or timeout.
     */
    public PaymentResponseDto waitForPaymentCompletion(String orderReference, long timeoutSeconds, long intervalMillis) {
        Order order = getOwnedOrder(orderReference);

        long safeTimeoutSeconds = clamp(timeoutSeconds, 1, MAX_POLL_TIMEOUT_SECONDS);
        long safeIntervalMillis = clamp(intervalMillis, MIN_POLL_INTERVAL_MILLIS, MAX_POLL_INTERVAL_MILLIS);
        long deadline = System.currentTimeMillis() + safeTimeoutSeconds * 1000;

        Payment payment = getPaymentByOrderId(order.getId());
        while (!isTerminal(payment.getStatus()) && System.currentTimeMillis() < deadline) {
            long remainingMillis = deadline - System.currentTimeMillis();
            sleep(Math.min(safeIntervalMillis, remainingMillis));
            payment = getPaymentByOrderId(order.getId());
            if (Thread.currentThread().isInterrupted()) {
                return PaymentResponseDto.from(payment);
            }
        }

        return PaymentResponseDto.from(payment);
    }

    private Order getOwnedOrder(String orderReference) {
        User currentUser = userService.getCurrentUser();
        Order order = orderRepository.findByOrderReference(orderReference)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (!order.getUser().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("User does not own the order");
        }
        return order;
    }

    private Payment getPaymentByOrderId(Long orderId) {
        return paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Payment not found for order"));
    }

    private boolean isTerminal(PaymentStatus status) {
        return status == PaymentStatus.COMPLETED
                || status == PaymentStatus.FAILED
                || status == PaymentStatus.CANCELLED;
    }

    private long clamp(long value, long min, long max) {
        return Math.max(min, Math.min(max, value));
    }

    private void sleep(long intervalMillis) {
        try {
            Thread.sleep(intervalMillis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

}
