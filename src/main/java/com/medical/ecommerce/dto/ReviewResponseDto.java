package com.medical.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO representing a review in responses.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReviewResponseDto {
    private Long id;
    private Long productId;
    private Long userId;
    private Integer rating;
    private String comment;

    public static ReviewResponseDto from(com.medical.ecommerce.domain.review.Review review) {
        return new ReviewResponseDto(
                review.getId(),
                review.getProduct().getId(),
                review.getUser().getId(),
                review.getRating(),
                review.getComment()
        );
    }
}
