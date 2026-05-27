package com.medical.ecommerce.repository;

import com.medical.ecommerce.domain.address.Address;
import com.medical.ecommerce.domain.common.AddressType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository extends JpaRepository<Address, Long> {
    List<Address> findByUserId(Long userId);
    Optional<Address> findByUserIdAndType(Long userId, AddressType type);
    long countByUserId(Long userId);
}
