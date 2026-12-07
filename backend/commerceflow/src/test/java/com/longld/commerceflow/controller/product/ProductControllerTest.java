package com.longld.commerceflow.controller.product;

import com.longld.commerceflow.common.PageResponse;
import com.longld.commerceflow.dto.product.response.ProductFilterOptionsResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductResponseDTO;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.exception.GlobalExceptionHandler;
import com.longld.commerceflow.service.product.ProductService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class ProductControllerTest {

    private MockMvc mockMvc;

    @Mock
    private ProductService productService;

    @InjectMocks
    private ProductController productController;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(productController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("GET /products returns paginated public products")
    void getPublicProducts_Returns200() throws Exception {
        ProductResponseDTO dto = ProductResponseDTO.builder()
                .id(1L)
                .name("Đèn bàn Nordic")
                .slug("den-ban-nordic")
                .basePrice(new BigDecimal("350000"))
                .inStock(true)
                .build();

        PageResponse<ProductResponseDTO> page = PageResponse.<ProductResponseDTO>builder()
                .content(List.of(dto))
                .pageNo(0)
                .pageSize(12)
                .totalElements(1)
                .totalPages(1)
                .last(true)
                .build();

        when(productService.getPublicProducts(
                any(), any(), any(), any(), any(), any(), any(), anyString(), any(Pageable.class)
        )).thenReturn(page);

        mockMvc.perform(get("/products").param("style", "Nordic"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1000))
                .andExpect(jsonPath("$.data.content[0].slug").value("den-ban-nordic"));
    }

    @Test
    @DisplayName("GET /products/filters returns distinct active filter options")
    void getFilterOptions_Returns200() throws Exception {
        when(productService.getFilterOptions()).thenReturn(
                ProductFilterOptionsResponseDTO.builder()
                        .styles(List.of("Minimalist", "Nordic"))
                        .materials(List.of("Gỗ Sồi", "Gốm"))
                        .minPrice(new BigDecimal("150000"))
                        .maxPrice(new BigDecimal("2500000"))
                        .build()
        );

        mockMvc.perform(get("/products/filters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(1000))
                .andExpect(jsonPath("$.data.styles[0]").value("Minimalist"))
                .andExpect(jsonPath("$.data.materials[0]").value("Gỗ Sồi"));
    }

    @Test
    @DisplayName("GET /products/{slug} returns 404 when product is inactive or not found")
    void getProductBySlug_InactiveOrMissing_Returns404() throws Exception {
        when(productService.getPublicProductBySlug("hidden-product"))
                .thenThrow(new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        mockMvc.perform(get("/products/hidden-product"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value(ErrorCode.PRODUCT_NOT_FOUND.getCode()));
    }
}

