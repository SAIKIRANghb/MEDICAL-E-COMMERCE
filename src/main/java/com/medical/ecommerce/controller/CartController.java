package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.CartDto;
import com.medical.ecommerce.dto.CartItemRequestDto;
import com.medical.ecommerce.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class CartController {

    private final CartService cartService;

    /**
     * View the current authenticated user's cart.
     */
    @GetMapping
    public ResponseEntity<CartDto> viewCart() {
        CartDto cart = cartService.getCurrentCart();
        return ResponseEntity.ok(cart);
    }

    /**
     * Add a product to the cart.
     */
    @PostMapping("/items")
    public ResponseEntity<CartDto> addItem(@Valid @RequestBody CartItemRequestDto request) {
        CartDto updated = cartService.addItem(request.getProductId(), request.getQuantity());
        return ResponseEntity.ok(updated);
    }

    /**
     * Update quantity of an existing cart item.
     */
    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartDto> updateItem(@PathVariable("itemId") Long itemId,
                                              @Valid @RequestBody CartItemRequestDto request) {
        CartDto updated = cartService.updateItemQuantity(itemId, request.getQuantity());
        return ResponseEntity.ok(updated);
    }

    /**
     * Remove an item from the cart.
     */
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<Void> removeItem(@PathVariable("itemId") Long itemId) {
        cartService.removeItem(itemId);
        return ResponseEntity.noContent().build();
    }
}
