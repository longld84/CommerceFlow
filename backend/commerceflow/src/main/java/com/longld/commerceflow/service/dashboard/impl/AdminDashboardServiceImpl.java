package com.longld.commerceflow.service.dashboard.impl;

import com.longld.commerceflow.dto.dashboard.response.AdminDashboardSummaryResponseDTO;
import com.longld.commerceflow.entity.product.Product;
import com.longld.commerceflow.entity.product.ProductVariant;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.repository.product.ProductRepository;
import com.longld.commerceflow.repository.product.ProductVariantRepository;
import com.longld.commerceflow.service.dashboard.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private static final int LOW_STOCK_THRESHOLD = 5;
    private static final int LOW_STOCK_LIMIT = 8;

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardSummaryResponseDTO getSummary() {
        long activeProducts = productRepository.countByIsActiveTrue();
        long draftProducts = productRepository.countByIsActiveFalse();
        long totalProducts = activeProducts + draftProducts;
        long totalCategories = categoryRepository.count();
        long lowStockVariantsCount = productVariantRepository.countByStockQuantityLessThanEqual(LOW_STOCK_THRESHOLD);

        List<AdminDashboardSummaryResponseDTO.LowStockVariantDTO> lowStockVariants =
                productVariantRepository.findLowStockVariants(
                        LOW_STOCK_THRESHOLD,
                        PageRequest.of(0, LOW_STOCK_LIMIT)
                ).stream().map(this::toLowStockDTO).toList();

        List<AdminDashboardSummaryResponseDTO.RecentProductDTO> recentProducts =
                productRepository.findTop5ByOrderByCreatedAtDesc().stream()
                        .map(this::toRecentProductDTO)
                        .toList();

        return AdminDashboardSummaryResponseDTO.builder()
                .totalProducts(totalProducts)
                .activeProducts(activeProducts)
                .draftProducts(draftProducts)
                .totalCategories(totalCategories)
                .lowStockThreshold(LOW_STOCK_THRESHOLD)
                .lowStockVariantsCount(lowStockVariantsCount)
                .todayRevenue(BigDecimal.ZERO)
                .newOrdersCount(0L)
                .lowStockVariants(lowStockVariants)
                .recentProducts(recentProducts)
                .build();
    }

    private AdminDashboardSummaryResponseDTO.LowStockVariantDTO toLowStockDTO(ProductVariant variant) {
        return AdminDashboardSummaryResponseDTO.LowStockVariantDTO.builder()
                .variantId(variant.getId())
                .productId(variant.getProduct().getId())
                .productName(variant.getProduct().getName())
                .productSlug(variant.getProduct().getSlug())
                .sku(variant.getSku())
                .color(variant.getColor())
                .size(variant.getSize())
                .stockQuantity(variant.getStockQuantity())
                .price(variant.getPrice())
                .build();
    }

    private AdminDashboardSummaryResponseDTO.RecentProductDTO toRecentProductDTO(Product product) {
        return AdminDashboardSummaryResponseDTO.RecentProductDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .basePrice(product.getBasePrice())
                .isActive(product.getIsActive())
                .createdAt(product.getCreatedAt())
                .build();
    }
}

