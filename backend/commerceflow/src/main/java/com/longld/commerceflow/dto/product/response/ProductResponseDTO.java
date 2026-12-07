package com.longld.commerceflow.dto.product.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductResponseDTO {

    private Long id;
    private String name;
    private String slug;
    private String description;
    private String material;
    private String style;
    private BigDecimal basePrice;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private Boolean inStock;
    private Boolean isActive;
    private Boolean isFeatured;
    private Integer soldCount;
    private CategorySummaryDTO category;

    @Builder.Default
    private List<ProductVariantResponseDTO> variants = new ArrayList<>();

    @Builder.Default
    private List<ProductImageResponseDTO> images = new ArrayList<>();

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategorySummaryDTO {
        private Long id;
        private String name;
        private String slug;
    }
}
