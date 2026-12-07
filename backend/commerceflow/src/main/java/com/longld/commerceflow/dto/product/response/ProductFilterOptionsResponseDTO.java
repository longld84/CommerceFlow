package com.longld.commerceflow.dto.product.response;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductFilterOptionsResponseDTO {
    private List<String> styles;
    private List<String> materials;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
}

