package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.OrderResponseDto;
import com.medical.ecommerce.dto.OrderRequestDto;
import com.medical.ecommerce.dto.PageResponseDto;
import com.medical.ecommerce.dto.CheckoutRequestDto;
import com.medical.ecommerce.mapper.OrderMapper;
import com.medical.ecommerce.service.OrderService;
import com.medical.ecommerce.service.UserService;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.domain.order.Order;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final UserService userService;
    private final OrderMapper orderMapper;

    private PageRequest pageRequest(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrderResponseDto> createOrder(@Valid @RequestBody OrderRequestDto request) {
        User user = userService.getCurrentUser();
        Order order = orderService.createOrder(user.getId(), request.getAddressId(), request.getItems());
        return ResponseEntity.ok(orderMapper.toResponseDto(order));
    }

    @PostMapping("/checkout")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrderResponseDto> checkoutCart(@Valid @RequestBody CheckoutRequestDto request) {
        User user = userService.getCurrentUser();
        Order order = orderService.createOrderFromCart(user.getId(), request.getAddressId());
        return ResponseEntity.ok(orderMapper.toResponseDto(order));
    }

    @GetMapping("/{orderReference}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrderResponseDto> getOrder(@PathVariable("orderReference") String orderReference) {
        User user = userService.getCurrentUser();
        Optional<Order> orderOpt = orderService.getOrderForUser(orderReference, user.getId());
        return orderOpt.map(o -> ResponseEntity.ok(orderMapper.toResponseDto(o)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/{orderReference}/address")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<OrderResponseDto> updateOrderAddress(
            @PathVariable("orderReference") String orderReference,
            @Valid @RequestBody CheckoutRequestDto request) {
        User user = userService.getCurrentUser();
        Order order = orderService.updateShippingAddress(orderReference, user.getId(), request.getAddressId());
        return ResponseEntity.ok(orderMapper.toResponseDto(order));
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PageResponseDto<OrderResponseDto>> listUserOrders(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        User user = userService.getCurrentUser();
        return ResponseEntity.ok(PageResponseDto.from(
                orderService.getOrdersByUser(user.getId(), pageRequest(page, size))
                        .map(orderMapper::toResponseDto)
        ));
    }
}
