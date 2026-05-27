package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.review.Review;
import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.domain.user.User;
import com.medical.ecommerce.dto.ReviewRequestDto;
import com.medical.ecommerce.dto.ReviewResponseDto;
import com.medical.ecommerce.repository.ReviewRepository;
import com.medical.ecommerce.repository.ProductRepository;
import com.medical.ecommerce.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderService orderService;

    @Transactional
    public ReviewResponseDto submitReview(Long userId, ReviewRequestDto request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        if (!orderService.hasUserPurchasedProduct(userId, product.getId())) {
            throw new IllegalArgumentException("Only purchased products can be reviewed");
        }
        if (reviewRepository.existsByUserIdAndProductId(userId, product.getId())) {
            throw new IllegalArgumentException("Product has already been reviewed by this user");
        }
        Review review = Review.builder()
                .user(user)
                .product(product)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();
        Review saved = reviewRepository.save(review);
        return ReviewResponseDto.from(saved);
    }

    public Page<ReviewResponseDto> getReviewsByProduct(Long productId, Pageable pageable) {
        return reviewRepository.findByProductId(productId, pageable)
                .map(ReviewResponseDto::from);
    }

    public Page<ReviewResponseDto> getReviewsByUser(Long userId, Pageable pageable) {
        return reviewRepository.findByUserId(userId, pageable)
                .map(ReviewResponseDto::from);
    }
}
