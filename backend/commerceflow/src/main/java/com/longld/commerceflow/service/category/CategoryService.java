package com.longld.commerceflow.service.category;

import com.longld.commerceflow.dto.category.request.CategoryRequestDTO;
import com.longld.commerceflow.dto.category.response.CategoryResponseDTO;

import java.util.List;

public interface CategoryService {

    List<CategoryResponseDTO> getCategoryTree();

    CategoryResponseDTO getCategoryBySlug(String slug);

    List<CategoryResponseDTO> getAdminCategoryTree();

    CategoryResponseDTO createCategory(CategoryRequestDTO request);

    CategoryResponseDTO updateCategory(Long id, CategoryRequestDTO request);

    void deleteCategory(Long id);
}

