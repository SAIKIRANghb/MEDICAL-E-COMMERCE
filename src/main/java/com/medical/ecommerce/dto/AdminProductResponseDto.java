package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.domain.common.ProductStatus;
import com.medical.ecommerce.domain.product.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminProductResponseDto {
    private Long id;
    private String sku;
    private String name;
    private String description;
    private ProductCategory category;
    private BigDecimal price;
    private ProductStatus status;
    private Integer maxPurchaseQuantity;
    private Integer stockQuantity;
    private Set<String> imageUrls;

    public static AdminProductResponseDto from(Product product) {
        Integer stock = product.getInventory() == null ? null : product.getInventory().getQuantity();
        return AdminProductResponseDto.builder()
                .id(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .price(product.getPrice())
                .status(product.getStatus())
                .maxPurchaseQuantity(product.getMaxPurchaseQuantity())
                .stockQuantity(stock)
                .imageUrls(product.getImageUrls())
                .build();
    }
}
