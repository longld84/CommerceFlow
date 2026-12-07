package com.longld.commerceflow.service.category.impl;

import com.longld.commerceflow.common.SlugUtils;
import com.longld.commerceflow.dto.category.request.CategoryRequestDTO;
import com.longld.commerceflow.dto.category.response.CategoryResponseDTO;
import com.longld.commerceflow.entity.category.Category;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.service.category.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private static final int MAX_CATEGORY_DEPTH = 3;

    private final CategoryRepository categoryRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDTO> getCategoryTree() {
        List<Category> all = categoryRepository.findAllWithParentOrderByIdAsc();
        return buildTree(all, null);
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponseDTO getCategoryBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));
        return toDTO(category, null);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDTO> getAdminCategoryTree() {
        List<Category> all = categoryRepository.findAllWithParentOrderByIdAsc();
        Map<Long, Long> productCounts = new HashMap<>();
        for (Object[] row : categoryRepository.countProductsGroupedByCategory()) {
            productCounts.put((Long) row[0], (Long) row[1]);
        }
        return buildTree(all, productCounts);
    }

    @Override
    @Transactional
    public CategoryResponseDTO createCategory(CategoryRequestDTO request) {
        Category parent = resolveAndValidateParent(null, request.getParentId(), 1);
        String slug = resolveSlugForCreate(request.getName(), request.getSlug());

        Category category = Category.builder()
                .name(request.getName().trim())
                .slug(slug)
                .parent(parent)
                .imageUrl(request.getImageUrl())
                .description(request.getDescription())
                .build();

        Category saved = categoryRepository.save(category);
        return toDTO(saved, null);
    }

    @Override
    @Transactional
    public CategoryResponseDTO updateCategory(Long id, CategoryRequestDTO request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        int subtreeDepth = calculateSubtreeDepth(category);
        Category parent = resolveAndValidateParent(id, request.getParentId(), subtreeDepth);
        String slug = resolveSlugForUpdate(id, category.getSlug(), request.getSlug());

        category.setName(request.getName().trim());
        category.setSlug(slug);
        category.setParent(parent);
        category.setImageUrl(request.getImageUrl());
        category.setDescription(request.getDescription());

        Category saved = categoryRepository.save(category);
        return toDTO(saved, null);
    }

    @Override
    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        if (categoryRepository.countByParentId(id) > 0) {
            throw new AppException(ErrorCode.CATEGORY_HAS_CHILDREN);
        }
        if (categoryRepository.countProductsByCategoryId(id) > 0) {
            throw new AppException(ErrorCode.CATEGORY_HAS_PRODUCTS);
        }

        categoryRepository.delete(category);
    }

    private Category resolveAndValidateParent(Long selfId, Long parentId, int subtreeDepth) {
        if (parentId == null) {
            return null;
        }
        if (selfId != null && selfId.equals(parentId)) {
            throw new AppException(ErrorCode.CATEGORY_CIRCULAR_REFERENCE);
        }

        Category parent = categoryRepository.findById(parentId)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND, "Parent category not found"));

        int parentDepth = 0;
        Category cursor = parent;
        Set<Long> visited = new HashSet<>();
        while (cursor != null) {
            if (!visited.add(cursor.getId())) {
                throw new AppException(ErrorCode.CATEGORY_CIRCULAR_REFERENCE);
            }
            if (selfId != null && selfId.equals(cursor.getId())) {
                throw new AppException(ErrorCode.CATEGORY_CIRCULAR_REFERENCE);
            }
            parentDepth++;
            cursor = cursor.getParent();
        }

        if (parentDepth + subtreeDepth > MAX_CATEGORY_DEPTH) {
            throw new AppException(ErrorCode.CATEGORY_MAX_DEPTH_EXCEEDED);
        }

        return parent;
    }

    private int calculateSubtreeDepth(Category category) {
        List<Category> children = category.getChildren();
        if (children == null || children.isEmpty()) {
            return 1;
        }
        int maxChildDepth = 0;
        for (Category child : children) {
            maxChildDepth = Math.max(maxChildDepth, calculateSubtreeDepth(child));
        }
        return 1 + maxChildDepth;
    }

    private String resolveSlugForCreate(String name, String manualSlug) {
        if (manualSlug != null && !manualSlug.isBlank()) {
            String normalized = SlugUtils.toSlug(manualSlug);
            if (normalized.isEmpty()) {
                throw new AppException(ErrorCode.VALIDATION_ERROR, "Invalid category slug");
            }
            if (categoryRepository.existsBySlug(normalized)) {
                throw new AppException(ErrorCode.CATEGORY_SLUG_ALREADY_EXISTS);
            }
            return normalized;
        }

        String baseSlug = SlugUtils.toSlug(name);
        if (baseSlug.isEmpty()) {
            baseSlug = "category";
        }
        String candidate = baseSlug;
        int suffix = 2;
        while (categoryRepository.existsBySlug(candidate)) {
            candidate = baseSlug + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String resolveSlugForUpdate(Long id, String currentSlug, String requestedSlug) {
        if (requestedSlug == null || requestedSlug.isBlank() || requestedSlug.trim().equals(currentSlug)) {
            return currentSlug;
        }

        String normalized = SlugUtils.toSlug(requestedSlug);
        if (normalized.isEmpty()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR, "Invalid category slug");
        }
        if (normalized.equals(currentSlug)) {
            return currentSlug;
        }
        if (categoryRepository.existsBySlugAndIdNot(normalized, id)) {
            throw new AppException(ErrorCode.CATEGORY_SLUG_ALREADY_EXISTS);
        }
        return normalized;
    }

    private List<CategoryResponseDTO> buildTree(List<Category> all, Map<Long, Long> productCounts) {
        Map<Long, CategoryResponseDTO> dtoMap = new LinkedHashMap<>();
        for (Category cat : all) {
            dtoMap.put(cat.getId(), toDTO(cat, productCounts));
        }

        List<CategoryResponseDTO> roots = new ArrayList<>();
        for (Category cat : all) {
            CategoryResponseDTO dto = dtoMap.get(cat.getId());
            if (cat.getParent() == null) {
                roots.add(dto);
            } else {
                CategoryResponseDTO parentDto = dtoMap.get(cat.getParent().getId());
                if (parentDto != null) {
                    parentDto.getChildren().add(dto);
                } else {
                    roots.add(dto);
                }
            }
        }
        return roots;
    }

    private CategoryResponseDTO toDTO(Category category, Map<Long, Long> productCounts) {
        return CategoryResponseDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .slug(category.getSlug())
                .imageUrl(category.getImageUrl())
                .description(category.getDescription())
                .parentId(category.getParent() != null ? category.getParent().getId() : null)
                .productCount(productCounts != null ? productCounts.getOrDefault(category.getId(), 0L) : null)
                .children(new ArrayList<>())
                .build();
    }
}

