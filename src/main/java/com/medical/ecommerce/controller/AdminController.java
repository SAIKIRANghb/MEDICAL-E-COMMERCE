package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.AdminDashboardStatsDto;
import com.medical.ecommerce.dto.AdminProductRequestDto;
import com.medical.ecommerce.dto.AdminProductResponseDto;
import com.medical.ecommerce.dto.InventoryAdjustmentDto;
import com.medical.ecommerce.dto.OrderResponseDto;
import com.medical.ecommerce.dto.OrderStatusUpdateDto;
import com.medical.ecommerce.dto.PageResponseDto;
import com.medical.ecommerce.dto.PaymentResponseDto;
import com.medical.ecommerce.dto.ReviewResponseDto;
import com.medical.ecommerce.dto.UserProfileDto;
import com.medical.ecommerce.dto.UserRoleUpdateDto;
import com.medical.ecommerce.mapper.OrderMapper;
import com.medical.ecommerce.service.AdminService;
import com.medical.ecommerce.service.ProductImageStorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final OrderMapper orderMapper;
    private final ProductImageStorageService productImageStorageService;

    private PageRequest pageRequest(int page, int size, String sortBy, String direction) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Sort.Direction sortDirection = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return PageRequest.of(safePage, safeSize, Sort.by(sortDirection, sortBy));
    }

    @GetMapping("/users")
    public ResponseEntity<PageResponseDto<UserProfileDto>> listUsers(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return ResponseEntity.ok(PageResponseDto.from(
                adminService.listUsers(pageRequest(page, size, sortBy, direction))
                        .map(UserProfileDto::new)
        ));
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<UserProfileDto> updateUserRole(
            @PathVariable("userId") Long userId,
            @Valid @RequestBody UserRoleUpdateDto request) {
        return ResponseEntity.ok(new UserProfileDto(adminService.updateUserRole(userId, request.getRole())));
    }

    @GetMapping("/products")
    public ResponseEntity<PageResponseDto<AdminProductResponseDto>> listProducts(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return ResponseEntity.ok(PageResponseDto.from(
                adminService.listProducts(pageRequest(page, size, sortBy, direction))
                        .map(AdminProductResponseDto::from)
        ));
    }

    @GetMapping("/products/{productId}")
    public ResponseEntity<AdminProductResponseDto> getProduct(@PathVariable("productId") Long productId) {
        return ResponseEntity.ok(AdminProductResponseDto.from(adminService.getProduct(productId)));
    }

    @PostMapping(value = "/products", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AdminProductResponseDto> createProduct(
            @Valid @RequestBody AdminProductRequestDto request) {
        return ResponseEntity.ok(AdminProductResponseDto.from(adminService.createProduct(request)));
    }

    @PostMapping(value = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AdminProductResponseDto> createProductWithImages(
            @Valid @RequestPart("product") AdminProductRequestDto request,
            @RequestPart(value = "images", required = false) List<MultipartFile> images) {
        Set<String> imageUrls = productImageStorageService.storeImages(images);
        return ResponseEntity.ok(AdminProductResponseDto.from(adminService.createProduct(request, imageUrls)));
    }

    @PutMapping("/products/{productId}")
    public ResponseEntity<AdminProductResponseDto> updateProduct(
            @PathVariable("productId") Long productId,
            @Valid @RequestBody AdminProductRequestDto request) {
        return ResponseEntity.ok(AdminProductResponseDto.from(adminService.updateProduct(productId, request)));
    }

    @DeleteMapping("/products/{productId}")
    public ResponseEntity<Void> deleteProduct(@PathVariable("productId") Long productId) {
        adminService.deleteProduct(productId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/products/{productId}/inventory")
    public ResponseEntity<AdminProductResponseDto> adjustInventory(
            @PathVariable("productId") Long productId,
            @Valid @RequestBody InventoryAdjustmentDto request) {
        adminService.adjustInventory(productId, request.getDelta());
        return ResponseEntity.ok(AdminProductResponseDto.from(adminService.getProduct(productId)));
    }

    @GetMapping("/orders")
    public ResponseEntity<PageResponseDto<OrderResponseDto>> listOrders(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return ResponseEntity.ok(PageResponseDto.from(
                adminService.listOrders(pageRequest(page, size, sortBy, direction))
                        .map(orderMapper::toResponseDto)
        ));
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<OrderResponseDto> getOrder(@PathVariable("orderId") Long orderId) {
        return ResponseEntity.ok(orderMapper.toResponseDto(adminService.getOrder(orderId)));
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<OrderResponseDto> updateOrderStatus(
            @PathVariable("orderId") Long orderId,
            @Valid @RequestBody OrderStatusUpdateDto request) {
        return ResponseEntity.ok(orderMapper.toResponseDto(
                adminService.updateOrderStatus(orderId, request.getStatus())));
    }

    @GetMapping("/payments")
    public ResponseEntity<PageResponseDto<PaymentResponseDto>> listPayments(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return ResponseEntity.ok(PageResponseDto.from(
                adminService.listPayments(pageRequest(page, size, sortBy, direction))
                        .map(PaymentResponseDto::from)
        ));
    }

    @GetMapping("/reviews")
    public ResponseEntity<PageResponseDto<ReviewResponseDto>> listReviews(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "sortBy", defaultValue = "id") String sortBy,
            @RequestParam(name = "direction", defaultValue = "desc") String direction) {
        return ResponseEntity.ok(PageResponseDto.from(
                adminService.listReviews(pageRequest(page, size, sortBy, direction))
                        .map(ReviewResponseDto::from)
        ));
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<AdminDashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable("reviewId") Long reviewId) {
        adminService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }
}
