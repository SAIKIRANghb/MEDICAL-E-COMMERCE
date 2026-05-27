package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.dto.ProductDto;
import com.medical.ecommerce.domain.product.Product;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

/**
 * DTO used for returning product information in API responses.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductResponseDto {
    private Long id;
    private String name;
    private String description;
    private ProductCategory category;
    private java.math.BigDecimal price;
    private com.medical.ecommerce.domain.common.ProductStatus status;
    private String sku;
    private Set<String> imageUrls;

    /**
     * Map a {@link ProductDto} to a {@link ProductResponseDto}.
     */
    public static ProductResponseDto from(ProductDto dto) {
        if (dto == null) {
            return null;
        }
        return ProductResponseDto.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .category(dto.getCategory())
                .price(dto.getPrice())
                .status(dto.getStatus())
                .sku(dto.getSku())
                .imageUrls(dto.getImageUrls())
                .build();
    }

    public static ProductResponseDto from(Product product) {
        if (product == null) {
            return null;
        }
        return ProductResponseDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .category(product.getCategory())
                .price(product.getPrice())
                .status(product.getStatus())
                .sku(product.getSku())
                .imageUrls(product.getImageUrls())
                .build();
    }
}
