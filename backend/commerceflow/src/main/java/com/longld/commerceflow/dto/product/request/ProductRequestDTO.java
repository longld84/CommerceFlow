package com.longld.commerceflow.dto.product.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductRequestDTO {

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    @NotBlank(message = "Product name is required")
    @Size(max = 255, message = "Product name must not exceed 255 characters")
    private String name;

    @Size(max = 255, message = "Product slug must not exceed 255 characters")
    private String slug;

    private String description;

    @Size(max = 150, message = "Material must not exceed 150 characters")
    private String material;

    @Size(max = 100, message = "Style must not exceed 100 characters")
    private String style;

    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private Boolean isFeatured = false;

    @Valid
    @Builder.Default
    private List<ProductVariantRequestDTO> variants = new ArrayList<>();

    @Valid
    @Builder.Default
    private List<ProductImageRequestDTO> images = new ArrayList<>();
}

