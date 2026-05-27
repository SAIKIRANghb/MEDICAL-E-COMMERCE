package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.PaymentRequestDto;
import com.medical.ecommerce.dto.PaymentResponseDto;
import com.medical.ecommerce.service.PaymentService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/**
 * Controller handling payment related operations.
 */
@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Validated
public class PaymentController {

    private final PaymentService paymentService;

    /**
     * Initiates a payment for the given order.
     */
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaymentResponseDto> initiatePayment(@Valid @RequestBody PaymentRequestDto request) {
        PaymentResponseDto response = paymentService.initiatePayment(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Retrieves the current payment status for a specific order.
     */
    @GetMapping("/{orderReference}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaymentResponseDto> getPaymentStatus(@PathVariable("orderReference") String orderReference) {
        PaymentResponseDto response = paymentService.getPaymentStatus(orderReference);
        return ResponseEntity.ok(response);
    }

    /**
     * Polls the payment status until it reaches a terminal state or timeout.
     */
    @GetMapping({"/{orderReference}/wait", "/{orderReference}/poll"})
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PaymentResponseDto> waitForPaymentCompletion(
            @PathVariable("orderReference") String orderReference,
            @RequestParam(name = "timeoutSeconds", defaultValue = "30") @Min(1) @Max(60) long timeoutSeconds,
            @RequestParam(name = "intervalMillis", defaultValue = "1000") @Min(250) @Max(5000) long intervalMillis) {
        PaymentResponseDto response = paymentService.waitForPaymentCompletion(orderReference, timeoutSeconds, intervalMillis);
        return ResponseEntity.ok(response);
    }
}
