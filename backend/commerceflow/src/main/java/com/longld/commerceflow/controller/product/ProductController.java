package com.longld.commerceflow.controller.product;

import com.longld.commerceflow.common.ApiResponse;
import com.longld.commerceflow.common.PageResponse;
import com.longld.commerceflow.dto.product.response.ProductFilterOptionsResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductResponseDTO;
import com.longld.commerceflow.service.product.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<ProductResponseDTO>>> getPublicProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categorySlug,
            @RequestParam(required = false) String material,
            @RequestParam(required = false) String style,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Boolean isFeatured,
            @RequestParam(required = false, defaultValue = "newest") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Pageable pageable = PageRequest.of(safePage, safeSize);
        return ResponseEntity.ok(ApiResponse.success(
                productService.getPublicProducts(
                        keyword, categorySlug, material, style, minPrice, maxPrice, isFeatured, sortBy, pageable
                )
        ));
    }

    @GetMapping("/filters")
    public ResponseEntity<ApiResponse<ProductFilterOptionsResponseDTO>> getFilterOptions() {
        return ResponseEntity.ok(ApiResponse.success(productService.getFilterOptions()));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ApiResponse<ProductResponseDTO>> getProductBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.success(productService.getPublicProductBySlug(slug)));
    }
}

