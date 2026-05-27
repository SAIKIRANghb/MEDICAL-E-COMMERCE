package com.medical.ecommerce.mapper;

import com.medical.ecommerce.domain.cart.Cart;
import com.medical.ecommerce.domain.cart.CartItem;
import com.medical.ecommerce.dto.CartDto;
import com.medical.ecommerce.dto.CartItemDto;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class CartMapper {

    public CartDto toDto(Cart cart) {
        List<CartItemDto> itemDtos = cart.getItems().stream()
                .map(this::toItemDto)
                .toList();
        BigDecimal total = itemDtos.stream()
                .map(CartItemDto::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return CartDto.builder()
                .cartId(cart.getId())
                .items(itemDtos)
                .totalAmount(total)
                .build();
    }

    private CartItemDto toItemDto(CartItem item) {
        return CartItemDto.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .totalPrice(item.getTotalPrice())
                .build();
    }
}
