package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.payment.PaymentMethod;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/**
 * DTO representing payment details returned to the client.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponseDto {
    private Long paymentId;
    private String orderReference;
    private BigDecimal amount;
    private PaymentMethod method;
    private PaymentStatus status;
    private OffsetDateTime createdAt;

    public static PaymentResponseDto from(com.medical.ecommerce.domain.payment.Payment payment) {
        return new PaymentResponseDto(
                payment.getId(),
                payment.getOrder().getOrderReference(),
                payment.getAmount(),
                payment.getMethod(),
                payment.getStatus(),
                payment.getCreatedAt()
        );
    }
}
