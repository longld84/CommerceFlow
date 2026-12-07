package com.longld.commerceflow.service.dashboard;

import com.longld.commerceflow.dto.dashboard.response.AdminDashboardSummaryResponseDTO;
import com.longld.commerceflow.entity.product.Product;
import com.longld.commerceflow.entity.product.ProductVariant;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.repository.product.ProductRepository;
import com.longld.commerceflow.repository.product.ProductVariantRepository;
import com.longld.commerceflow.service.dashboard.impl.AdminDashboardServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminDashboardServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private AdminDashboardServiceImpl adminDashboardService;

    @Test
    @DisplayName("getSummary aggregates real product, category and low-stock variant metrics")
    void getSummary_ReturnsAggregatedMetrics() {
        Product product = Product.builder()
                .id(1L)
                .name("Đèn bàn Nordic")
                .slug("den-ban-nordic")
                .basePrice(new BigDecimal("350000"))
                .isActive(true)
                .build();

        ProductVariant lowVariant = ProductVariant.builder()
                .id(10L)
                .product(product)
                .sku("SKU-LOW")
                .color("Trắng")
                .stockQuantity(2)
                .price(new BigDecimal("350000"))
                .build();

        when(productRepository.countByIsActiveTrue()).thenReturn(8L);
        when(productRepository.countByIsActiveFalse()).thenReturn(2L);
        when(categoryRepository.count()).thenReturn(5L);
        when(productVariantRepository.countByStockQuantityLessThanEqual(5)).thenReturn(3L);
        when(productVariantRepository.findLowStockVariants(eq(5), any(Pageable.class)))
                .thenReturn(List.of(lowVariant));
        when(productRepository.findTop5ByOrderByCreatedAtDesc()).thenReturn(List.of(product));

        AdminDashboardSummaryResponseDTO summary = adminDashboardService.getSummary();

        assertEquals(10L, summary.getTotalProducts());
        assertEquals(8L, summary.getActiveProducts());
        assertEquals(2L, summary.getDraftProducts());
        assertEquals(5L, summary.getTotalCategories());
        assertEquals(3L, summary.getLowStockVariantsCount());
        assertEquals(1, summary.getLowStockVariants().size());
        assertEquals("SKU-LOW", summary.getLowStockVariants().get(0).getSku());
        assertEquals(1, summary.getRecentProducts().size());
        assertEquals(BigDecimal.ZERO, summary.getTodayRevenue());
        assertEquals(0L, summary.getNewOrdersCount());
    }
}

