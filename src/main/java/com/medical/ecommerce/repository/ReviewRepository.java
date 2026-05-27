package com.medical.ecommerce.repository;

import com.medical.ecommerce.domain.review.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    @EntityGraph(attributePaths = {"product", "user"})
    List<Review> findAll();

    @EntityGraph(attributePaths = {"product", "user"})
    Page<Review> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"product", "user"})
    Page<Review> findByProductId(Long productId, Pageable pageable);

    @EntityGraph(attributePaths = {"product", "user"})
    Page<Review> findByUserId(Long userId, Pageable pageable);

    boolean existsByUserIdAndProductId(Long userId, Long productId);
}
