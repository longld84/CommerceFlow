package com.longld.commerceflow.dto.dashboard.response;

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
public class AdminDashboardSummaryResponseDTO {

    private long totalProducts;
    private long activeProducts;
    private long draftProducts;
    private long totalCategories;
    private int lowStockThreshold;
    private long lowStockVariantsCount;
    private BigDecimal todayRevenue;
    private long newOrdersCount;

    @Builder.Default
    private List<LowStockVariantDTO> lowStockVariants = new ArrayList<>();

    @Builder.Default
    private List<RecentProductDTO> recentProducts = new ArrayList<>();

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowStockVariantDTO {
        private Long variantId;
        private Long productId;
        private String productName;
        private String productSlug;
        private String sku;
        private String color;
        private String size;
        private Integer stockQuantity;
        private BigDecimal price;
    }

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentProductDTO {
        private Long id;
        private String name;
        private String slug;
        private BigDecimal basePrice;
        private Boolean isActive;
        private LocalDateTime createdAt;
    }
}

