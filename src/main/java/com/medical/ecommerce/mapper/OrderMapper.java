package com.medical.ecommerce.mapper;

import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.order.OrderItem;
import com.medical.ecommerce.dto.AddressDto;
import com.medical.ecommerce.dto.OrderItemDto;
import com.medical.ecommerce.dto.OrderResponseDto;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class OrderMapper {

    public OrderResponseDto toResponseDto(Order order) {
        List<OrderItemDto> itemDtos = order.getItems().stream()
                .map(this::toItemDto)
                .toList();
        return OrderResponseDto.builder()
                .orderReference(order.getOrderReference() == null ? "ORD-" + order.getId() : order.getOrderReference())
                .status(order.getStatus())
                .shippingAddress(AddressDto.from(order.getShippingAddress()))
                .items(itemDtos)
                .totalAmount(order.getTotalAmount())
                .build();
    }

    private OrderItemDto toItemDto(OrderItem item) {
        return OrderItemDto.builder()
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .build();
    }
}
