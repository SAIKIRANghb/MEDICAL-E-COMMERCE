package com.medical.ecommerce.repository;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.domain.common.ProductStatus;
import com.medical.ecommerce.domain.product.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    List<Product> findAll();

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    Page<Product> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    Optional<Product> findById(Long id);

    Optional<Product> findBySku(String sku);
    boolean existsBySku(String sku);

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    List<Product> findByStatus(ProductStatus status);

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    Page<Product> findByStatusIn(Collection<ProductStatus> statuses, Pageable pageable);

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    Page<Product> findByStatusInAndCategory(Collection<ProductStatus> statuses, ProductCategory category, Pageable pageable);

    @EntityGraph(attributePaths = {"inventory", "imageUrls"})
    @Query("""
            select p from Product p
            where p.status in :statuses
              and (
                lower(p.name) like lower(concat('%', :term, '%'))
                or lower(p.sku) like lower(concat('%', :term, '%'))
              )
            """)
    Page<Product> searchByStatusesAndNameOrSku(
            @Param("statuses") Collection<ProductStatus> statuses,
            @Param("term") String term,
            Pageable pageable);

    @Query("""
            select distinct p.category from Product p
            where p.status in :statuses
              and p.category is not null
            order by p.category
            """)
    List<ProductCategory> findDistinctCategoriesByStatusIn(@Param("statuses") Collection<ProductStatus> statuses);
}
