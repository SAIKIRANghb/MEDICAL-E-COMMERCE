package com.medical.ecommerce.repository;

import com.medical.ecommerce.domain.order.Order;
import com.medical.ecommerce.domain.common.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"items", "items.product", "user", "shippingAddress"})
    List<Order> findAll();

    @EntityGraph(attributePaths = {"items", "items.product", "user", "shippingAddress"})
    Page<Order> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"items", "items.product", "user", "shippingAddress"})
    Optional<Order> findById(Long id);

    @EntityGraph(attributePaths = {"items", "items.product", "user", "shippingAddress"})
    Optional<Order> findByOrderReference(String orderReference);

    @EntityGraph(attributePaths = {"items", "items.product", "user", "shippingAddress"})
    Page<Order> findByUserId(Long userId, Pageable pageable);

    List<Order> findByStatus(OrderStatus status);

    @Query("""
            select case when count(o) > 0 then true else false end from Order o
            join o.items item
            where o.user.id = :userId
              and item.product.id = :productId
              and o.status in :statuses
            """)
    boolean existsPurchasedProduct(
            @Param("userId") Long userId,
            @Param("productId") Long productId,
            @Param("statuses") List<OrderStatus> statuses);
}
