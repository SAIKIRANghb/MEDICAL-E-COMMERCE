package com.medical.ecommerce.dto;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.domain.common.ProductStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminProductRequestDto {
    @NotBlank(message = "SKU is required")
    @Size(max = 80, message = "SKU must not exceed 80 characters")
    private String sku;

    @NotBlank(message = "Product name is required")
    @Size(max = 160, message = "Product name must not exceed 160 characters")
    private String name;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    @NotNull(message = "Category is required")
    private ProductCategory category;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
    private BigDecimal price;

    @NotNull(message = "Status is required")
    private ProductStatus status;

    @NotNull(message = "Maximum purchase quantity is required")
    @Min(value = 1, message = "Maximum purchase quantity must be positive")
    private Integer maxPurchaseQuantity;

    @NotNull(message = "Initial stock is required")
    @Min(value = 0, message = "Initial stock cannot be negative")
    private Integer initialStock;
}
