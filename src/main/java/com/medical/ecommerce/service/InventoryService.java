package com.medical.ecommerce.service;

import com.medical.ecommerce.domain.common.ProductStatus;
import com.medical.ecommerce.domain.inventory.Inventory;
import com.medical.ecommerce.domain.product.Product;
import com.medical.ecommerce.repository.InventoryRepository;
import com.medical.ecommerce.repository.ProductRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductRepository productRepository;

    @CacheEvict(value = "products", allEntries = true)
    public void validatePurchasable(Product product, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be positive");
        }
        if (product.getStatus() != ProductStatus.ACTIVE) {
            throw new IllegalArgumentException("Product is not available: " + product.getId());
        }
        Inventory inventory = inventoryRepository.findByProductId(product.getId())
                .orElseThrow(() -> new IllegalArgumentException("Inventory not found for product: " + product.getId()));
        if (inventory.getQuantity() < quantity) {
            product.setStatus(ProductStatus.OUT_OF_STOCK);
            productRepository.save(product);
            throw new IllegalArgumentException("Insufficient stock for product: " + product.getId());
        }
        if (product.getMaxPurchaseQuantity() != null && quantity > product.getMaxPurchaseQuantity()) {
            throw new IllegalArgumentException("Quantity exceeds maximum purchase limit for product: " + product.getId());
        }
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public void deductStock(Product product, int quantity) {
        validatePurchasable(product, quantity);
        adjustStock(product.getId(), -quantity);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Inventory adjustStock(Long productId, int delta) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new IllegalArgumentException("Inventory not found for product: " + productId));
        int newQuantity = inventory.getQuantity() + delta;
        if (newQuantity < 0) {
            throw new IllegalArgumentException("Insufficient stock for product: " + productId);
        }
        inventory.setQuantity(newQuantity);
        Inventory saved = inventoryRepository.save(inventory);
        Product product = saved.getProduct();
        if (product != null && product.getStatus() != ProductStatus.DISCONTINUED) {
            product.setStatus(newQuantity == 0 ? ProductStatus.OUT_OF_STOCK : ProductStatus.ACTIVE);
            productRepository.save(product);
        }
        return saved;
    }
}
