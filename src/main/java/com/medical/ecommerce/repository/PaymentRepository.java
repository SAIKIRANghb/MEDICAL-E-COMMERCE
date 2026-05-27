package com.medical.ecommerce.repository;

import com.medical.ecommerce.domain.payment.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    @EntityGraph(attributePaths = {"order"})
    List<Payment> findAll();

    @EntityGraph(attributePaths = {"order"})
    Page<Payment> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"order"})
    Optional<Payment> findByOrderId(Long orderId);
    boolean existsByOrderId(Long orderId);
}
