package com.longld.commerceflow.dto.category.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CategoryResponseDTO {

    private Long id;
    private String name;
    private String slug;
    private String imageUrl;
    private String description;
    private Long parentId;
    private Long productCount;

    @Builder.Default
    private List<CategoryResponseDTO> children = new ArrayList<>();
}

