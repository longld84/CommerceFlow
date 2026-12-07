package com.longld.commerceflow.dto.product.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductImageResponseDTO {
    private Long id;
    private String imageUrl;
    private String publicId;
    private Boolean isThumbnail;
    private Integer displayOrder;
}

