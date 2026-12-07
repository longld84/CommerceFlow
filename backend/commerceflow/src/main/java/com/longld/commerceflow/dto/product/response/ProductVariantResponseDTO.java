package com.longld.commerceflow.dto.product.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariantResponseDTO {
    private Long id;
    private String sku;
    private String color;
    private String size;
    private BigDecimal price;
    private Integer stockQuantity;
    private String imageUrl;
}

