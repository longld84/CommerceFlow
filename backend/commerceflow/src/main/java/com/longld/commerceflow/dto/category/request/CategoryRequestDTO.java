package com.longld.commerceflow.dto.category.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequestDTO {

    @NotBlank(message = "Category name is required")
    @Size(max = 150, message = "Category name must not exceed 150 characters")
    private String name;

    @Size(max = 200, message = "Category slug must not exceed 200 characters")
    private String slug;

    private Long parentId;

    @Pattern(regexp = "^($|https?://.*)", message = "Image URL must start with http:// or https://")
    private String imageUrl;

    private String description;
}

