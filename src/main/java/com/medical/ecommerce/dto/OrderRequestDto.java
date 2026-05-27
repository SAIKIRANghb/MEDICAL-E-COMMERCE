package com.medical.ecommerce.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * DTO used to create a new order. For simplicity the request contains a list of {@link OrderItemRequestDto}
 * entities that will be persisted directly. In a production‑grade API you would separate the
 * request model from the persistence entity and perform validation/lookup of the product and
 * price, but this minimal representation satisfies the current controller implementation.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequestDto {
    /**
     * List of items to be ordered. Each {@link OrderItemRequestDto} must contain a product reference,
     * quantity and the unit price. The total price is calculated by the service.
     */
    @NotEmpty(message = "Order must include at least one item")
    @Valid
    private List<OrderItemRequestDto> items;

    @NotNull(message = "Shipping address is required")
    private Long addressId;
}
