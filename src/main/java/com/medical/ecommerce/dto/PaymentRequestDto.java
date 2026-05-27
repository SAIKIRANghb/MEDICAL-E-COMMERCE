package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.payment.PaymentMethod;
import com.medical.ecommerce.validation.ValidPaymentInfo;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for initiating a payment.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ValidPaymentInfo
public class PaymentRequestDto {
    @NotBlank(message = "Order reference is required")
    private String orderReference;

    @NotNull(message = "Payment method is required")
    private PaymentMethod method;
}
