package com.longld.commerceflow.service.product;

import com.longld.commerceflow.common.PageResponse;
import com.longld.commerceflow.dto.product.request.ProductRequestDTO;
import com.longld.commerceflow.dto.product.response.ProductFilterOptionsResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductResponseDTO;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;

public interface ProductService {

    // Admin operations
    PageResponse<ProductResponseDTO> getAdminProducts(String keyword, Long categoryId, Boolean isActive, Pageable pageable);

    ProductResponseDTO getAdminProductById(Long id);

    ProductResponseDTO createProduct(ProductRequestDTO request);

    ProductResponseDTO updateProduct(Long id, ProductRequestDTO request);

    ProductResponseDTO updateProductStatus(Long id, boolean isActive);

    void deleteProduct(Long id);

    // Public storefront operations
    PageResponse<ProductResponseDTO> getPublicProducts(
            String keyword,
            String categorySlug,
            String material,
            String style,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean isFeatured,
            String sortBy,
            Pageable pageable
    );

    ProductResponseDTO getPublicProductBySlug(String slug);

    ProductFilterOptionsResponseDTO getFilterOptions();
}

