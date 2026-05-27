package com.medical.ecommerce.controller;

import com.medical.ecommerce.domain.common.ProductCategory;
import com.medical.ecommerce.dto.PageResponseDto;
import com.medical.ecommerce.dto.ProductResponseDto;
import com.medical.ecommerce.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    private PageRequest pageRequest(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        return PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
    }

    @GetMapping
    public ResponseEntity<PageResponseDto<ProductResponseDto>> listProducts(
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size,
            @RequestParam(name = "category", required = false) String category) {
        return ResponseEntity.ok(PageResponseDto.from(
                productService.getActiveProductsByCategory(category, pageRequest(page, size))
                        .map(ProductResponseDto::from)
        ));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ProductCategory>> listCategories() {
        return ResponseEntity.ok(productService.getActiveCategories());
    }

    @GetMapping("/categories/all")
    public ResponseEntity<List<ProductCategory>> listAllCategories() {
        return ResponseEntity.ok(Arrays.asList(ProductCategory.values()));
    }

    @GetMapping("/search")
    public ResponseEntity<PageResponseDto<ProductResponseDto>> searchProducts(
            @RequestParam(name = "q", required = false) String q,
            @RequestParam(name = "name", required = false) String name,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "10") int size) {
        String term = StringUtils.hasText(q) ? q : name;
        return ResponseEntity.ok(PageResponseDto.from(
                productService.searchByName(term, pageRequest(page, size))
                        .map(ProductResponseDto::from)
        ));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDto> getProduct(@PathVariable("id") Long id) {
        return productService.getProductById(id)
                .map(product -> ResponseEntity.ok(ProductResponseDto.from(product)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
