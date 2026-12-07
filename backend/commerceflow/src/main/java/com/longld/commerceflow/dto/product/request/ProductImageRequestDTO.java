package com.longld.commerceflow.dto.product.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductImageRequestDTO {

    private Long id;

    @NotBlank(message = "Image URL is required")
    @Pattern(regexp = "^https?://.*", message = "Image URL must start with http:// or https://")
    private String imageUrl;

    private String publicId;

    private Boolean isThumbnail;

    private Integer displayOrder;
}

