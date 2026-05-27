package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.common.OrderStatus;
import com.medical.ecommerce.domain.common.ProductStatus;
import com.medical.ecommerce.domain.inventory.Inventory;
import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.payment.Payment;
import com.medical.ecommerce.domain.payment.PaymentStatus;
import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.domain.review.Review;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.dto.AdminDashboardStatsDto;
import com.medical.ecommerce.dto.AdminProductRequestDto;
import com.medical.ecommerce.repository.InventoryRepository;
import com.medical.ecommerce.repository.OrderRepository;
import com.medical.ecommerce.repository.PaymentRepository;
import com.medical.ecommerce.repository.ProductRepository;
import com.medical.ecommerce.repository.ReviewRepository;
import com.medical.ecommerce.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryService inventoryService;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;

    public List<User> listUsers() {
        return userRepository.findAll();
    }

    public Page<User> listUsers(Pageable pageable) {
        return userRepository.findAll(pageable);
    }

    @Transactional
    public User updateUserRole(Long userId, com.medical.ecommerce.domain.common.UserRole role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setRole(role);
        return userRepository.save(user);
    }

    public List<Product> listProducts() {
        return productRepository.findAll();
    }

    public Page<Product> listProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }

    public Product getProduct(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Product createProduct(AdminProductRequestDto request) {
        return createProduct(request, Set.of());
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Product createProduct(AdminProductRequestDto request, Set<String> imageUrls) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new IllegalArgumentException("SKU already exists");
        }
        Product product = Product.builder()
                .sku(request.getSku())
                .name(request.getName())
                .description(request.getDescription())
                .category(request.getCategory())
                .price(request.getPrice())
                .status(statusForStock(request.getStatus(), request.getInitialStock()))
                .maxPurchaseQuantity(request.getMaxPurchaseQuantity())
                .imageUrls(imageUrls == null ? new LinkedHashSet<>() : new LinkedHashSet<>(imageUrls))
                .build();
        Product saved = productRepository.save(product);
        Inventory inventory = Inventory.builder()
                .product(saved)
                .quantity(request.getInitialStock())
                .build();
        inventoryRepository.save(inventory);
        saved.setInventory(inventory);
        return saved;
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Product updateProduct(Long productId, AdminProductRequestDto request) {
        Product product = getProduct(productId);
        if (!product.getSku().equals(request.getSku()) && productRepository.existsBySku(request.getSku())) {
            throw new IllegalArgumentException("SKU already exists");
        }
        product.setSku(request.getSku());
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setStatus(statusForStock(request.getStatus(), request.getInitialStock()));
        product.setMaxPurchaseQuantity(request.getMaxPurchaseQuantity());
        Product saved = productRepository.save(product);

        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseGet(() -> inventoryRepository.save(Inventory.builder()
                        .product(saved)
                        .quantity(0)
                        .build()));
        int delta = request.getInitialStock() - inventory.getQuantity();
        if (delta != 0) {
            inventoryService.adjustStock(productId, delta);
        }
        saved.setInventory(inventoryRepository.findByProductId(productId).orElse(null));
        return saved;
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public void deleteProduct(Long productId) {
        Product product = getProduct(productId);
        product.setStatus(ProductStatus.DISCONTINUED);

        inventoryRepository.findByProductId(productId).ifPresent(inventory -> {
            inventory.setQuantity(0);
            inventoryRepository.save(inventory);
            product.setInventory(inventory);
        });

        productRepository.save(product);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Inventory adjustInventory(Long productId, int delta) {
        return inventoryService.adjustStock(productId, delta);
    }

    public List<Order> listOrders() {
        return orderRepository.findAll();
    }

    public Page<Order> listOrders(Pageable pageable) {
        return orderRepository.findAll(pageable);
    }

    public Order getOrder(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, com.medical.ecommerce.domain.common.OrderStatus status) {
        Order order = getOrder(orderId);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    public List<Payment> listPayments() {
        return paymentRepository.findAll();
    }

    public Page<Payment> listPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable);
    }

    public List<Review> listReviews() {
        return reviewRepository.findAll();
    }

    public Page<Review> listReviews(Pageable pageable) {
        return reviewRepository.findAll(pageable);
    }

    public AdminDashboardStatsDto getDashboardStats() {
        List<Product> products = productRepository.findAll();
        List<Order> orders = orderRepository.findAll();
        List<Payment> payments = paymentRepository.findAll();
        List<Review> reviews = reviewRepository.findAll();

        BigDecimal totalRevenue = payments.stream()
                .filter(payment -> payment.getStatus() == PaymentStatus.COMPLETED)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new AdminDashboardStatsDto(
                products.size(),
                orders.size(),
                reviews.size(),
                payments.size(),
                totalRevenue,
                enumCounts(ProductStatus.values(), products.stream()
                        .collect(Collectors.groupingBy(product -> product.getStatus().name(), Collectors.counting()))),
                enumCounts(OrderStatus.values(), orders.stream()
                        .collect(Collectors.groupingBy(order -> order.getStatus().name(), Collectors.counting()))),
                enumCounts(PaymentStatus.values(), payments.stream()
                        .collect(Collectors.groupingBy(payment -> payment.getStatus().name(), Collectors.counting()))),
                ratingCounts(reviews.stream()
                        .collect(Collectors.groupingBy(review -> String.valueOf(review.getRating()), Collectors.counting())))
        );
    }

    private Map<String, Long> enumCounts(Enum<?>[] values, Map<String, Long> counts) {
        Map<String, Long> normalized = new LinkedHashMap<>();
        Arrays.stream(values).forEach(value -> normalized.put(value.name(), counts.getOrDefault(value.name(), 0L)));
        return normalized;
    }

    private Map<String, Long> ratingCounts(Map<String, Long> counts) {
        Map<String, Long> normalized = new LinkedHashMap<>();
        for (int rating = 1; rating <= 5; rating++) {
            String key = String.valueOf(rating);
            normalized.put(key, counts.getOrDefault(key, 0L));
        }
        return normalized;
    }

    private ProductStatus statusForStock(ProductStatus requestedStatus, int stockQuantity) {
        if (requestedStatus == ProductStatus.DISCONTINUED) {
            return requestedStatus;
        }
        return stockQuantity <= 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE;
    }

    @Transactional
    public void deleteReview(Long reviewId) {
        if (!reviewRepository.existsById(reviewId)) {
            throw new IllegalArgumentException("Review not found");
        }
        reviewRepository.deleteById(reviewId);
    }
}
