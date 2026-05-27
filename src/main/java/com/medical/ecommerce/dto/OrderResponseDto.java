package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * DTO representing an order response sent to clients.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderResponseDto {
    private String orderReference;
    private OrderStatus status;
    private AddressDto shippingAddress;
    private List<OrderItemDto> items;
    private BigDecimal totalAmount;
}
