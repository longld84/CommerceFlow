package com.longld.commerceflow.service.product;

import com.longld.commerceflow.dto.product.request.ProductImageRequestDTO;
import com.longld.commerceflow.dto.product.request.ProductRequestDTO;
import com.longld.commerceflow.dto.product.request.ProductVariantRequestDTO;
import com.longld.commerceflow.dto.product.response.ProductResponseDTO;
import com.longld.commerceflow.entity.category.Category;
import com.longld.commerceflow.entity.product.Product;
import com.longld.commerceflow.entity.product.ProductImage;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.repository.product.ProductRepository;
import com.longld.commerceflow.repository.product.ProductVariantRepository;
import com.longld.commerceflow.service.media.MediaService;
import com.longld.commerceflow.service.product.impl.ProductServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceImplTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductVariantRepository productVariantRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private MediaService mediaService;

    @InjectMocks
    private ProductServiceImpl productService;

    @Test
    @DisplayName("createProduct throws PRODUCT_NO_VARIANTS when isActive=true and variants list is empty")
    void createProduct_ActiveWithoutVariants_ThrowsBadRequest() {
        Category cat = Category.builder().id(1L).name("Đèn").slug("den").build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));

        ProductRequestDTO request = ProductRequestDTO.builder()
                .categoryId(1L)
                .name("Đèn bàn Nordic")
                .isActive(true)
                .variants(List.of())
                .build();

        AppException ex = assertThrows(AppException.class, () -> productService.createProduct(request));
        assertEquals(ErrorCode.PRODUCT_NO_VARIANTS, ex.getErrorCode());
    }

    @Test
    @DisplayName("createProduct computes basePrice as min variant price, normalizes Title Case and ensures single thumbnail")
    void createProduct_ValidRequest_ComputesBasePriceAndNormalizesFields() {
        Category cat = Category.builder().id(1L).name("Đèn").slug("den").build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productVariantRepository.existsBySku(any())).thenReturn(false);
        when(productRepository.existsBySlug("den-ban-nordic")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> {
            Product p = inv.getArgument(0);
            p.setId(100L);
            return p;
        });

        ProductRequestDTO request = ProductRequestDTO.builder()
                .categoryId(1L)
                .name("Đèn bàn Nordic")
                .material("  gỗ sồi  ")
                .style("nordic")
                .isActive(true)
                .variants(List.of(
                        ProductVariantRequestDTO.builder().sku("SKU-1").price(new BigDecimal("450000")).stockQuantity(5).build(),
                        ProductVariantRequestDTO.builder().sku("SKU-2").price(new BigDecimal("350000")).stockQuantity(0).build()
                ))
                .images(List.of(
                        ProductImageRequestDTO.builder().imageUrl("https://cdn/2.jpg").publicId("pid-2").displayOrder(2).isThumbnail(false).build(),
                        ProductImageRequestDTO.builder().imageUrl("https://cdn/1.jpg").publicId("pid-1").displayOrder(1).isThumbnail(false).build()
                ))
                .build();

        ProductResponseDTO result = productService.createProduct(request);

        assertEquals(new BigDecimal("350000"), result.getBasePrice());
        assertEquals("Gỗ Sồi", result.getMaterial());
        assertEquals("Nordic", result.getStyle());
        assertTrue(result.getInStock());
        assertEquals(2, result.getImages().size());
        assertTrue(result.getImages().get(0).getIsThumbnail());
        assertFalse(result.getImages().get(1).getIsThumbnail());
    }

    @Test
    @DisplayName("updateProduct deletes removed gallery images from Cloudinary")
    void updateProduct_RemovedImage_DeletesFromCloudinary() {
        Category cat = Category.builder().id(1L).name("Đèn").slug("den").build();
        Product existing = Product.builder()
                .id(10L)
                .category(cat)
                .name("Đèn cũ")
                .slug("den-cu")
                .basePrice(new BigDecimal("200000"))
                .isActive(true)
                .variants(new ArrayList<>())
                .images(new ArrayList<>(List.of(
                        ProductImage.builder().id(1L).imageUrl("https://cdn/old.jpg").publicId("old-pid").displayOrder(0).isThumbnail(true).build(),
                        ProductImage.builder().id(2L).imageUrl("https://cdn/keep.jpg").publicId("keep-pid").displayOrder(1).isThumbnail(false).build()
                )))
                .build();

        when(productRepository.findById(10L)).thenReturn(Optional.of(existing));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productVariantRepository.findBySku("SKU-A")).thenReturn(Optional.empty());
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductRequestDTO request = ProductRequestDTO.builder()
                .categoryId(1L)
                .name("Đèn mới")
                .isActive(true)
                .variants(List.of(
                        ProductVariantRequestDTO.builder().sku("SKU-A").price(new BigDecimal("250000")).stockQuantity(3).build()
                ))
                .images(List.of(
                        ProductImageRequestDTO.builder().imageUrl("https://cdn/keep.jpg").publicId("keep-pid").displayOrder(0).isThumbnail(true).build()
                ))
                .build();

        ProductResponseDTO result = productService.updateProduct(10L, request);

        assertEquals("den-cu", result.getSlug());
        verify(mediaService, times(1)).deleteImage("old-pid");
        verify(mediaService, never()).deleteImage("keep-pid");
    }

    @Test
    @DisplayName("updateProduct updates existing variant in-place preserving variant ID and SKU")
    void updateProduct_ExistingVariantWithSameSku_PreservesVariantId() {
        Category cat = Category.builder().id(1L).name("Đèn").slug("den").build();
        com.longld.commerceflow.entity.product.ProductVariant oldVariant =
                com.longld.commerceflow.entity.product.ProductVariant.builder()
                        .id(55L)
                        .sku("SKU-KEEP")
                        .price(new BigDecimal("200000"))
                        .stockQuantity(5)
                        .build();
        Product existing = Product.builder()
                .id(10L)
                .category(cat)
                .name("Đèn cũ")
                .slug("den-cu")
                .basePrice(new BigDecimal("200000"))
                .isActive(true)
                .variants(new ArrayList<>(List.of(oldVariant)))
                .images(new ArrayList<>())
                .build();
        oldVariant.setProduct(existing);

        when(productRepository.findById(10L)).thenReturn(Optional.of(existing));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(cat));
        when(productVariantRepository.findBySku("SKU-KEEP")).thenReturn(Optional.of(oldVariant));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductRequestDTO request = ProductRequestDTO.builder()
                .categoryId(1L)
                .name("Đèn cũ")
                .isActive(true)
                .variants(List.of(
                        ProductVariantRequestDTO.builder()
                                .id(55L)
                                .sku("SKU-KEEP")
                                .price(new BigDecimal("280000"))
                                .stockQuantity(12)
                                .build()
                ))
                .images(List.of())
                .build();

        ProductResponseDTO result = productService.updateProduct(10L, request);

        assertEquals(1, result.getVariants().size());
        assertEquals(55L, result.getVariants().get(0).getId());
        assertEquals(new BigDecimal("280000"), result.getBasePrice());
        verify(productRepository, never()).flush();
    }

    @Test
    @DisplayName("updateProductStatus throws PRODUCT_NO_VARIANTS when activating product without variants")
    void updateProductStatus_ActivateWithoutVariants_ThrowsBadRequest() {
        Product existing = Product.builder()
                .id(10L)
                .name("Draft")
                .slug("draft")
                .isActive(false)
                .variants(new ArrayList<>())
                .build();
        when(productRepository.findById(10L)).thenReturn(Optional.of(existing));

        AppException ex = assertThrows(AppException.class, () -> productService.updateProductStatus(10L, true));
        assertEquals(ErrorCode.PRODUCT_NO_VARIANTS, ex.getErrorCode());
    }

    @Test
    @DisplayName("deleteProduct deletes product and removes all associated Cloudinary images")
    void deleteProduct_ValidId_DeletesProductAndImages() {
        Product existing = Product.builder()
                .id(10L)
                .name("Lamp")
                .slug("lamp")
                .images(List.of(
                        ProductImage.builder().imageUrl("u1").publicId("pid-1").build(),
                        ProductImage.builder().imageUrl("u2").publicId("pid-2").build()
                ))
                .build();
        when(productRepository.findById(10L)).thenReturn(Optional.of(existing));

        productService.deleteProduct(10L);

        verify(productRepository).delete(existing);
        verify(mediaService).deleteImage("pid-1");
        verify(mediaService).deleteImage("pid-2");
    }

    @Test
    @DisplayName("getPublicProductBySlug throws PRODUCT_NOT_FOUND when product is inactive or missing")
    void getPublicProductBySlug_NotFoundOrInactive_ThrowsNotFound() {
        when(productRepository.findBySlugAndIsActiveTrue("hidden-slug")).thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class, () -> productService.getPublicProductBySlug("hidden-slug"));
        assertEquals(ErrorCode.PRODUCT_NOT_FOUND, ex.getErrorCode());
    }

    @Test
    @DisplayName("getFilterOptions returns distinct active styles, materials and price range")
    void getFilterOptions_ReturnsAggregatedOptions() {
        when(productRepository.findDistinctActiveStyles()).thenReturn(List.of("Minimalist", "Nordic"));
        when(productRepository.findDistinctActiveMaterials()).thenReturn(List.of("Gỗ Sồi"));
        when(productRepository.findActivePriceRange()).thenReturn(
                List.<Object[]>of(new Object[]{new BigDecimal("100000"), new BigDecimal("1500000")})
        );

        var options = productService.getFilterOptions();

        assertEquals(List.of("Minimalist", "Nordic"), options.getStyles());
        assertEquals(List.of("Gỗ Sồi"), options.getMaterials());
        assertEquals(new BigDecimal("100000"), options.getMinPrice());
        assertEquals(new BigDecimal("1500000"), options.getMaxPrice());
    }
}

