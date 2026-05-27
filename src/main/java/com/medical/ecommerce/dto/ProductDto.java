package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.domain.common.ProductStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.Set;

/**
 * Data Transfer Object for exposing product information via REST API.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private ProductCategory category;
    private BigDecimal price;
    private ProductStatus status;
    private String sku; // optional stock keeping unit
    private Set<String> imageUrls;
}
