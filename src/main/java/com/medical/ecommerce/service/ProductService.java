package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.domain.common.ProductStatus;
import com.medical.ecommerce.repository.ProductRepository;
import com.medical.ecommerce.repository.InventoryRepository;
import com.medical.ecommerce.domain.inventory.Inventory;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryService inventoryService;
    private static final List<ProductStatus> CUSTOMER_VISIBLE_STATUSES = List.of(
            ProductStatus.ACTIVE,
            ProductStatus.OUT_OF_STOCK
    );

    public Page<Product> getActiveProductsByCategory(String category, Pageable pageable) {
        String normalized = category == null ? "" : category.trim();
        if (normalized.isBlank()) {
            return productRepository.findByStatusIn(CUSTOMER_VISIBLE_STATUSES, pageable);
        }
        return productRepository.findByStatusInAndCategory(CUSTOMER_VISIBLE_STATUSES, ProductCategory.fromValue(normalized), pageable);
    }

    public List<ProductCategory> getActiveCategories() {
        return productRepository.findDistinctCategoriesByStatusIn(CUSTOMER_VISIBLE_STATUSES);
    }

    public Optional<Product> getProductById(Long productId) {
        return productRepository.findById(productId);
    }

    public Page<Product> searchByName(String name, Pageable pageable) {
        String term = name == null ? "" : name.trim();
        if (term.isBlank()) {
            return productRepository.findByStatusIn(CUSTOMER_VISIBLE_STATUSES, pageable);
        }
        return productRepository.searchByStatusesAndNameOrSku(CUSTOMER_VISIBLE_STATUSES, term, pageable);
    }

    @Transactional
    public Product createProduct(Product product, int initialStock) {
        product.setStatus(initialStock <= 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE);
        Product saved = productRepository.save(product);
        Inventory inventory = Inventory.builder()
                .product(saved)
                .quantity(initialStock)
                .build();
        inventoryRepository.save(inventory);
        return saved;
    }

    @Transactional
    public Product updateProduct(Long productId, Product updatedData) {
        Product existing = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        existing.setName(updatedData.getName());
        existing.setDescription(updatedData.getDescription());
        existing.setCategory(updatedData.getCategory());
        existing.setPrice(updatedData.getPrice());
        existing.setStatus(updatedData.getStatus());
        return productRepository.save(existing);
    }

    /** Adjust inventory quantity (positive for restock, negative for deduction) */
    @Transactional
    public Inventory adjustInventory(Long productId, int delta) {
        return inventoryService.adjustStock(productId, delta);
    }
}
