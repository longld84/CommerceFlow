package com.longld.commerceflow.service.category;

import com.longld.commerceflow.dto.category.request.CategoryRequestDTO;
import com.longld.commerceflow.dto.category.response.CategoryResponseDTO;
import com.longld.commerceflow.entity.category.Category;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.service.category.impl.CategoryServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceImplTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryServiceImpl categoryService;

    @Test
    @DisplayName("createCategory auto-generates slug with numeric suffix when duplicate exists")
    void createCategory_DuplicateAutoSlug_AddsSuffix() {
        CategoryRequestDTO request = CategoryRequestDTO.builder()
                .name("Đèn Bàn")
                .build();

        when(categoryRepository.existsBySlug("den-ban")).thenReturn(true);
        when(categoryRepository.existsBySlug("den-ban-2")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> {
            Category c = inv.getArgument(0);
            c.setId(10L);
            return c;
        });

        CategoryResponseDTO result = categoryService.createCategory(request);

        assertEquals("den-ban-2", result.getSlug());
        assertEquals(10L, result.getId());
    }

    @Test
    @DisplayName("createCategory throws CATEGORY_SLUG_ALREADY_EXISTS when manual slug duplicates")
    void createCategory_DuplicateManualSlug_ThrowsConflict() {
        CategoryRequestDTO request = CategoryRequestDTO.builder()
                .name("Đèn Bàn")
                .slug("den-ban-dep")
                .build();

        when(categoryRepository.existsBySlug("den-ban-dep")).thenReturn(true);

        AppException ex = assertThrows(AppException.class, () -> categoryService.createCategory(request));
        assertEquals(ErrorCode.CATEGORY_SLUG_ALREADY_EXISTS, ex.getErrorCode());
    }

    @Test
    @DisplayName("createCategory throws CATEGORY_MAX_DEPTH_EXCEEDED when parent is already at level 3")
    void createCategory_ParentAtLevel3_ThrowsMaxDepthExceeded() {
        Category level1 = Category.builder().id(1L).name("Phòng khách").slug("phong-khach").build();
        Category level2 = Category.builder().id(2L).name("Đèn").slug("den").parent(level1).build();
        Category level3 = Category.builder().id(3L).name("Đèn bàn").slug("den-ban").parent(level2).build();

        when(categoryRepository.findById(3L)).thenReturn(Optional.of(level3));

        CategoryRequestDTO request = CategoryRequestDTO.builder()
                .name("Đèn bàn nhỏ")
                .parentId(3L)
                .build();

        AppException ex = assertThrows(AppException.class, () -> categoryService.createCategory(request));
        assertEquals(ErrorCode.CATEGORY_MAX_DEPTH_EXCEEDED, ex.getErrorCode());
    }

    @Test
    @DisplayName("updateCategory preserves existing slug when name changes and slug is omitted")
    void updateCategory_NameChangedWithoutSlug_KeepsOldSlug() {
        Category existing = Category.builder()
                .id(1L)
                .name("Đèn cũ")
                .slug("den-cu")
                .build();

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(categoryRepository.save(any(Category.class))).thenAnswer(inv -> inv.getArgument(0));

        CategoryRequestDTO request = CategoryRequestDTO.builder()
                .name("Đèn mới")
                .build();

        CategoryResponseDTO result = categoryService.updateCategory(1L, request);

        assertEquals("Đèn mới", result.getName());
        assertEquals("den-cu", result.getSlug());
    }

    @Test
    @DisplayName("updateCategory throws CATEGORY_CIRCULAR_REFERENCE when parentId is a descendant")
    void updateCategory_CircularHierarchy_ThrowsBadRequest() {
        Category root = Category.builder().id(1L).name("Root").slug("root").build();
        Category child = Category.builder().id(2L).name("Child").slug("child").parent(root).build();

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(root));
        when(categoryRepository.findById(2L)).thenReturn(Optional.of(child));

        CategoryRequestDTO request = CategoryRequestDTO.builder()
                .name("Root")
                .parentId(2L)
                .build();

        AppException ex = assertThrows(AppException.class, () -> categoryService.updateCategory(1L, request));
        assertEquals(ErrorCode.CATEGORY_CIRCULAR_REFERENCE, ex.getErrorCode());
    }

    @Test
    @DisplayName("deleteCategory throws CATEGORY_HAS_CHILDREN when category still has children")
    void deleteCategory_HasChildren_ThrowsConflict() {
        Category existing = Category.builder().id(1L).name("Parent").slug("parent").build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(categoryRepository.countByParentId(1L)).thenReturn(2L);

        AppException ex = assertThrows(AppException.class, () -> categoryService.deleteCategory(1L));
        assertEquals(ErrorCode.CATEGORY_HAS_CHILDREN, ex.getErrorCode());
        verify(categoryRepository, never()).delete(any());
    }

    @Test
    @DisplayName("deleteCategory throws CATEGORY_HAS_PRODUCTS when category still has products")
    void deleteCategory_HasProducts_ThrowsConflict() {
        Category existing = Category.builder().id(1L).name("Leaf").slug("leaf").build();
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(categoryRepository.countByParentId(1L)).thenReturn(0L);
        when(categoryRepository.countProductsByCategoryId(1L)).thenReturn(5L);

        AppException ex = assertThrows(AppException.class, () -> categoryService.deleteCategory(1L));
        assertEquals(ErrorCode.CATEGORY_HAS_PRODUCTS, ex.getErrorCode());
        verify(categoryRepository, never()).delete(any());
    }

    @Test
    @DisplayName("getCategoryTree builds nested hierarchy cleanly")
    void getCategoryTree_ValidData_ReturnsNestedTree() {
        Category root = Category.builder().id(1L).name("Phòng khách").slug("phong-khach").build();
        Category child = Category.builder().id(2L).name("Đèn").slug("den").parent(root).build();

        when(categoryRepository.findAllWithParentOrderByIdAsc()).thenReturn(List.of(root, child));

        List<CategoryResponseDTO> tree = categoryService.getCategoryTree();

        assertEquals(1, tree.size());
        assertEquals("phong-khach", tree.get(0).getSlug());
        assertEquals(1, tree.get(0).getChildren().size());
        assertEquals("den", tree.get(0).getChildren().get(0).getSlug());
    }
}

