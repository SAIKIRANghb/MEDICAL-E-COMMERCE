package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderStatusUpdateDto {
    @NotNull(message = "Order status is required")
    private OrderStatus status;
}
