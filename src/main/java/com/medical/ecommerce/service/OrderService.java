package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.order.OrderItem;
import com.medical.ecommerce.domain.common.OrderStatus;
import com.medical.ecommerce.dto.OrderItemRequestDto;
import com.medical.ecommerce.factory.OrderFactory;
import com.medical.ecommerce.repository.OrderRepository;
import com.medical.ecommerce.repository.AddressRepository;
import com.medical.ecommerce.repository.UserRepository;
import com.medical.ecommerce.repository.ProductRepository;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.domain.product.Product;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;
    private final InventoryService inventoryService;
    private final OrderPricingService orderPricingService;
    private final OrderFactory orderFactory;

    @Transactional
    public Order createOrder(Long userId, Long addressId, List<OrderItemRequestDto> itemRequests, boolean clearCartAfterOrder) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        var shippingAddress = addressRepository.findById(addressId)
                .filter(address -> address.getUser().getId().equals(userId))
                .orElseThrow(() -> new IllegalArgumentException("Shipping address not found"));

        List<OrderItem> items = itemRequests.stream()
                .map(req -> {
                    Product product = productRepository.findById(req.getProductId())
                            .orElseThrow(() -> new IllegalArgumentException("Product not found: " + req.getProductId()));
                    inventoryService.deductStock(product, req.getQuantity());
                    BigDecimal unitPrice = product.getPrice();
                    BigDecimal totalPrice = orderPricingService.calculateItemTotal(product, req.getQuantity());
                    return orderFactory.createItem(product, req.getQuantity(), unitPrice, totalPrice);
                })
                .collect(Collectors.toList());

        BigDecimal totalAmount = orderPricingService.calculateOrderTotal(items);
        Order order = orderFactory.createPendingOrder(user, shippingAddress, items, totalAmount);
        Order saved = orderRepository.save(order);
        if (clearCartAfterOrder) {
            cartService.clearCart(userId);
        }
        return saved;
    }

    @Transactional
    public Order createOrder(Long userId, Long addressId, List<OrderItemRequestDto> itemRequests) {
        return createOrder(userId, addressId, itemRequests, false);
    }

    @Transactional
    public Order createOrderFromCart(Long userId, Long addressId) {
        List<OrderItemRequestDto> itemRequests = cartService.getCartItems(userId).stream()
                .map(item -> new OrderItemRequestDto(item.getProduct().getId(), item.getQuantity()))
                .toList();
        if (itemRequests.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }
        return createOrder(userId, addressId, itemRequests, true);
    }

    public Optional<Order> getOrder(Long orderId) {
        return orderRepository.findById(orderId);
    }

    public Optional<Order> getOrderForUser(Long orderId, Long userId) {
        return orderRepository.findById(orderId)
                .filter(order -> order.getUser().getId().equals(userId));
    }

    @Transactional
    public Optional<Order> getOrderForUser(String orderReference, Long userId) {
        return orderRepository.findByOrderReference(orderReference)
                .filter(order -> order.getUser().getId().equals(userId))
                .map(this::ensureOrderReference);
    }

    @Transactional
    public Order updateShippingAddress(String orderReference, Long userId, Long addressId) {
        Order order = orderRepository.findByOrderReference(orderReference)
                .filter(existingOrder -> existingOrder.getUser().getId().equals(userId))
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new IllegalArgumentException("Address can only be changed before payment");
        }
        var shippingAddress = addressRepository.findById(addressId)
                .filter(address -> address.getUser().getId().equals(userId))
                .orElseThrow(() -> new IllegalArgumentException("Shipping address not found"));
        order.setShippingAddress(shippingAddress);
        return orderRepository.save(order);
    }

    @Transactional
    public Page<Order> getOrdersByUser(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable)
                .map(this::ensureOrderReference);
    }

    @Transactional
    public Order updateStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        order.setStatus(newStatus);
        return orderRepository.save(order);
    }

    public boolean hasUserPurchasedProduct(Long userId, Long productId) {
        return orderRepository.existsPurchasedProduct(
                userId,
                productId,
                List.of(OrderStatus.CONFIRMED, OrderStatus.SHIPPED, OrderStatus.DELIVERED)
        );
    }

    private Order ensureOrderReference(Order order) {
        if (order.getOrderReference() == null || order.getOrderReference().isBlank()) {
            order.setOrderReference(newOrderReference());
            return orderRepository.save(order);
        }
        return order;
    }

    private String newOrderReference() {
        return "ORD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
