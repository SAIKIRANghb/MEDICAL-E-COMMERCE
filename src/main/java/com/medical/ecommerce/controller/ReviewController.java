package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.PageResponseDto;
import com.medical.ecommerce.dto.ReviewRequestDto;
import com.medical.ecommerce.dto.ReviewResponseDto;
import com.medical.ecommerce.service.ReviewService;
import com.medical.ecommerce.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.medical.ecommerce.domain.user.User;
/**
 * Controller handling product review operations.
 */
@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    private PageRequest pageRequest(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id"));
    }

    /**
     * Submit a new review for a product.
     * The authenticated user is inferred from {@link UserService#getCurrentUser()}.
     */
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ReviewResponseDto> submitReview(@Valid @RequestBody ReviewRequestDto request) {
        User user = userService.getCurrentUser(); // assumes UserService provides this method
        ReviewResponseDto response = reviewService.submitReview(user.getId(), request);
        return ResponseEntity.ok(response);
    }

    /**
     * List all reviews for a specific product.
     *
     * @param productId the product identifier
     * @return list of review DTOs
     */
    @GetMapping("/product/{productId}")
    public ResponseEntity<PageResponseDto<ReviewResponseDto>> getReviewsByProduct(
            @PathVariable("productId") Long productId,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(PageResponseDto.from(
                reviewService.getReviewsByProduct(productId, pageRequest(page, size))
        ));
    }

    /**
     * List all reviews authored by a specific user.
     *
     * @param userId the user identifier
     * @return list of review DTOs
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<PageResponseDto<ReviewResponseDto>> getReviewsByUser(
            @PathVariable("userId") Long userId,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        return ResponseEntity.ok(PageResponseDto.from(
                reviewService.getReviewsByUser(userId, pageRequest(page, size))
        ));
    }
}
