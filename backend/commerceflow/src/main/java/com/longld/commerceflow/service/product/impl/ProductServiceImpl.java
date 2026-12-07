package com.longld.commerceflow.service.product.impl;

import com.longld.commerceflow.common.PageResponse;
import com.longld.commerceflow.common.SlugUtils;
import com.longld.commerceflow.dto.product.request.ProductImageRequestDTO;
import com.longld.commerceflow.dto.product.request.ProductRequestDTO;
import com.longld.commerceflow.dto.product.request.ProductVariantRequestDTO;
import com.longld.commerceflow.dto.product.response.ProductFilterOptionsResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductImageResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductResponseDTO;
import com.longld.commerceflow.dto.product.response.ProductVariantResponseDTO;
import com.longld.commerceflow.entity.category.Category;
import com.longld.commerceflow.entity.product.Product;
import com.longld.commerceflow.entity.product.ProductImage;
import com.longld.commerceflow.entity.product.ProductVariant;
import com.longld.commerceflow.exception.AppException;
import com.longld.commerceflow.exception.ErrorCode;
import com.longld.commerceflow.repository.category.CategoryRepository;
import com.longld.commerceflow.repository.product.ProductRepository;
import com.longld.commerceflow.repository.product.ProductVariantRepository;
import com.longld.commerceflow.repository.product.specification.ProductSpecification;
import com.longld.commerceflow.service.media.MediaService;
import com.longld.commerceflow.service.product.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final CategoryRepository categoryRepository;
    private final MediaService mediaService;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDTO> getAdminProducts(
            String keyword, Long categoryId, Boolean isActive, Pageable pageable
    ) {
        Specification<Product> spec = ProductSpecification.buildAdminFilter(keyword, categoryId, isActive);
        Page<Product> page = productRepository.findAll(spec, pageable);
        List<ProductResponseDTO> content = page.getContent().stream()
                .map(this::toProductResponseDTO)
                .toList();
        return PageResponse.of(page, content);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDTO getAdminProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
        return toProductResponseDTO(product);
    }

    @Override
    @Transactional
    public ProductResponseDTO createProduct(ProductRequestDTO request) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        boolean active = request.getIsActive() == null || request.getIsActive();
        List<ProductVariantRequestDTO> variantReqs = request.getVariants() != null
                ? request.getVariants() : Collections.emptyList();

        if (active && variantReqs.isEmpty()) {
            throw new AppException(ErrorCode.PRODUCT_NO_VARIANTS);
        }

        validateUniqueSkusForCreate(variantReqs);
        String slug = resolveSlugForCreate(request.getName(), request.getSlug());

        Product product = Product.builder()
                .category(category)
                .name(request.getName().trim())
                .slug(slug)
                .description(request.getDescription())
                .material(SlugUtils.toTitleCase(request.getMaterial()))
                .style(SlugUtils.toTitleCase(request.getStyle()))
                .basePrice(calculateMinVariantPrice(variantReqs))
                .isActive(active)
                .isFeatured(Boolean.TRUE.equals(request.getIsFeatured()))
                .soldCount(0)
                .build();

        for (ProductVariantRequestDTO vReq : variantReqs) {
            product.getVariants().add(buildVariant(product, vReq));
        }
        product.getImages().addAll(buildNormalizedImages(product, request.getImages()));

        Product saved = productRepository.save(product);
        return toProductResponseDTO(saved);
    }

    @Override
    @Transactional
    public ProductResponseDTO updateProduct(Long id, ProductRequestDTO request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        boolean active = request.getIsActive() == null ? product.getIsActive() : request.getIsActive();
        List<ProductVariantRequestDTO> variantReqs = request.getVariants() != null
                ? request.getVariants() : Collections.emptyList();

        if (active && variantReqs.isEmpty()) {
            throw new AppException(ErrorCode.PRODUCT_NO_VARIANTS);
        }

        validateUniqueSkusForUpdate(id, variantReqs);
        String slug = resolveSlugForUpdate(id, product.getSlug(), request.getSlug());

        List<String> removedPublicIds = collectRemovedImagePublicIds(product.getImages(), request.getImages());

        product.setCategory(category);
        product.setName(request.getName().trim());
        product.setSlug(slug);
        product.setDescription(request.getDescription());
        product.setMaterial(SlugUtils.toTitleCase(request.getMaterial()));
        product.setStyle(SlugUtils.toTitleCase(request.getStyle()));
        product.setIsActive(active);
        if (request.getIsFeatured() != null) {
            product.setIsFeatured(request.getIsFeatured());
        }
        product.setBasePrice(calculateMinVariantPrice(variantReqs));

        syncVariants(product, variantReqs);

        product.getImages().clear();
        product.getImages().addAll(buildNormalizedImages(product, request.getImages()));

        Product saved = productRepository.save(product);
        deleteImagesQuietly(removedPublicIds);
        return toProductResponseDTO(saved);
    }

    @Override
    @Transactional
    public ProductResponseDTO updateProductStatus(Long id, boolean isActive) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        if (isActive && (product.getVariants() == null || product.getVariants().isEmpty())) {
            throw new AppException(ErrorCode.PRODUCT_NO_VARIANTS);
        }

        product.setIsActive(isActive);
        Product saved = productRepository.save(product);
        return toProductResponseDTO(saved);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));

        List<String> publicIds = product.getImages().stream()
                .map(ProductImage::getPublicId)
                .filter(pid -> pid != null && !pid.isBlank())
                .toList();

        productRepository.delete(product);
        deleteImagesQuietly(publicIds);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponseDTO> getPublicProducts(
            String keyword,
            String categorySlug,
            String material,
            String style,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean isFeatured,
            String sortBy,
            Pageable pageable
    ) {
        Set<Long> categoryIds = resolveCategorySubtreeIds(categorySlug);
        if (categorySlug != null && !categorySlug.isBlank() && categoryIds.isEmpty()) {
            return PageResponse.of(Page.empty(pageable));
        }

        Pageable effectivePageable = PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                resolveSort(sortBy)
        );

        Specification<Product> spec = ProductSpecification.buildPublicFilter(
                keyword, categoryIds, material, style, minPrice, maxPrice, isFeatured
        );
        Page<Product> page = productRepository.findAll(spec, effectivePageable);
        List<ProductResponseDTO> content = page.getContent().stream()
                .map(this::toProductResponseDTO)
                .toList();
        return PageResponse.of(page, content);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDTO getPublicProductBySlug(String slug) {
        Product product = productRepository.findBySlugAndIsActiveTrue(slug)
                .orElseThrow(() -> new AppException(ErrorCode.PRODUCT_NOT_FOUND));
        return toProductResponseDTO(product);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductFilterOptionsResponseDTO getFilterOptions() {
        List<String> styles = productRepository.findDistinctActiveStyles();
        List<String> materials = productRepository.findDistinctActiveMaterials();
        BigDecimal minPrice = BigDecimal.ZERO;
        BigDecimal maxPrice = BigDecimal.ZERO;

        List<Object[]> rangeRows = productRepository.findActivePriceRange();
        if (rangeRows != null && !rangeRows.isEmpty() && rangeRows.get(0) != null) {
            Object[] row = rangeRows.get(0);
            if (row[0] != null) {
                minPrice = (BigDecimal) row[0];
            }
            if (row[1] != null) {
                maxPrice = (BigDecimal) row[1];
            }
        }

        return ProductFilterOptionsResponseDTO.builder()
                .styles(styles)
                .materials(materials)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .build();
    }

    private void validateUniqueSkusForCreate(List<ProductVariantRequestDTO> variants) {
        Set<String> seenSkus = new HashSet<>();
        for (ProductVariantRequestDTO vReq : variants) {
            String sku = vReq.getSku().trim();
            if (!seenSkus.add(sku.toLowerCase(Locale.ROOT))) {
                throw new AppException(ErrorCode.PRODUCT_SKU_ALREADY_EXISTS, "Duplicate SKU in request: " + sku);
            }
            if (productVariantRepository.existsBySku(sku)) {
                throw new AppException(ErrorCode.PRODUCT_SKU_ALREADY_EXISTS, "SKU already exists: " + sku);
            }
        }
    }

    private void validateUniqueSkusForUpdate(Long productId, List<ProductVariantRequestDTO> variants) {
        Set<String> seenSkus = new HashSet<>();
        for (ProductVariantRequestDTO vReq : variants) {
            String sku = vReq.getSku().trim();
            if (!seenSkus.add(sku.toLowerCase(Locale.ROOT))) {
                throw new AppException(ErrorCode.PRODUCT_SKU_ALREADY_EXISTS, "Duplicate SKU in request: " + sku);
            }
            productVariantRepository.findBySku(sku).ifPresent(existing -> {
                if (!existing.getProduct().getId().equals(productId)) {
                    throw new AppException(ErrorCode.PRODUCT_SKU_ALREADY_EXISTS, "SKU already exists: " + sku);
                }
            });
        }
    }

    private BigDecimal calculateMinVariantPrice(List<ProductVariantRequestDTO> variants) {
        return variants.stream()
                .map(ProductVariantRequestDTO::getPrice)
                .filter(Objects::nonNull)
                .min(BigDecimal::compareTo)
                .orElse(BigDecimal.ZERO);
    }

    private void syncVariants(Product product, List<ProductVariantRequestDTO> variantReqs) {
        Map<Long, ProductVariant> existingById = new HashMap<>();
        for (ProductVariant existing : product.getVariants()) {
            if (existing.getId() != null) {
                existingById.put(existing.getId(), existing);
            }
        }

        Set<Long> retainedIds = new HashSet<>();
        for (ProductVariantRequestDTO vReq : variantReqs) {
            if (vReq.getId() != null && existingById.containsKey(vReq.getId())) {
                retainedIds.add(vReq.getId());
            }
        }

        boolean removedAny = product.getVariants().removeIf(
                v -> v.getId() == null || !retainedIds.contains(v.getId())
        );
        if (removedAny) {
            // Flush orphan deletes before inserting new variants to prevent unique SKU constraint violations
            productRepository.flush();
        }

        for (ProductVariantRequestDTO vReq : variantReqs) {
            if (vReq.getId() != null && existingById.containsKey(vReq.getId())) {
                ProductVariant existing = existingById.get(vReq.getId());
                existing.setSku(vReq.getSku().trim());
                existing.setColor(vReq.getColor() != null ? vReq.getColor().trim() : null);
                existing.setSize(vReq.getSize() != null ? vReq.getSize().trim() : null);
                existing.setPrice(vReq.getPrice());
                existing.setStockQuantity(vReq.getStockQuantity());
                existing.setImageUrl(vReq.getImageUrl());
            } else {
                product.getVariants().add(buildVariant(product, vReq));
            }
        }
    }

    private ProductVariant buildVariant(Product product, ProductVariantRequestDTO vReq) {
        return ProductVariant.builder()
                .product(product)
                .sku(vReq.getSku().trim())
                .color(vReq.getColor() != null ? vReq.getColor().trim() : null)
                .size(vReq.getSize() != null ? vReq.getSize().trim() : null)
                .price(vReq.getPrice())
                .stockQuantity(vReq.getStockQuantity())
                .imageUrl(vReq.getImageUrl())
                .build();
    }

    private List<ProductImage> buildNormalizedImages(Product product, List<ProductImageRequestDTO> imageReqs) {
        if (imageReqs == null || imageReqs.isEmpty()) {
            return Collections.emptyList();
        }

        List<ProductImageRequestDTO> sorted = new ArrayList<>(imageReqs);
        sorted.sort(Comparator.comparingInt(img -> img.getDisplayOrder() != null ? img.getDisplayOrder() : 0));

        int thumbnailIndex = -1;
        for (int i = 0; i < sorted.size(); i++) {
            if (Boolean.TRUE.equals(sorted.get(i).getIsThumbnail())) {
                thumbnailIndex = i;
                break;
            }
        }
        if (thumbnailIndex == -1) {
            thumbnailIndex = 0;
        }

        List<ProductImage> result = new ArrayList<>(sorted.size());
        for (int i = 0; i < sorted.size(); i++) {
            ProductImageRequestDTO req = sorted.get(i);
            result.add(ProductImage.builder()
                    .product(product)
                    .imageUrl(req.getImageUrl())
                    .publicId(req.getPublicId())
                    .isThumbnail(i == thumbnailIndex)
                    .displayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : i)
                    .build());
        }
        return result;
    }

    private List<String> collectRemovedImagePublicIds(
            List<ProductImage> existingImages, List<ProductImageRequestDTO> newImages
    ) {
        if (existingImages == null || existingImages.isEmpty()) {
            return Collections.emptyList();
        }
        Set<String> retainedPublicIds = new HashSet<>();
        if (newImages != null) {
            for (ProductImageRequestDTO req : newImages) {
                if (req.getPublicId() != null && !req.getPublicId().isBlank()) {
                    retainedPublicIds.add(req.getPublicId().trim());
                }
            }
        }
        return existingImages.stream()
                .map(ProductImage::getPublicId)
                .filter(pid -> pid != null && !pid.isBlank() && !retainedPublicIds.contains(pid.trim()))
                .toList();
    }

    private void deleteImagesQuietly(List<String> publicIds) {
        for (String publicId : publicIds) {
            try {
                mediaService.deleteImage(publicId);
            } catch (Exception e) {
                log.warn("Failed to delete Cloudinary image publicId={}: {}", publicId, e.getMessage());
            }
        }
    }

    private String resolveSlugForCreate(String name, String manualSlug) {
        if (manualSlug != null && !manualSlug.isBlank()) {
            String normalized = SlugUtils.toSlug(manualSlug);
            if (normalized.isEmpty()) {
                throw new AppException(ErrorCode.VALIDATION_ERROR, "Invalid product slug");
            }
            if (productRepository.existsBySlug(normalized)) {
                throw new AppException(ErrorCode.PRODUCT_SLUG_ALREADY_EXISTS);
            }
            return normalized;
        }

        String baseSlug = SlugUtils.toSlug(name);
        if (baseSlug.isEmpty()) {
            baseSlug = "product";
        }
        String candidate = baseSlug;
        int suffix = 2;
        while (productRepository.existsBySlug(candidate)) {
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
            throw new AppException(ErrorCode.VALIDATION_ERROR, "Invalid product slug");
        }
        if (normalized.equals(currentSlug)) {
            return currentSlug;
        }
        if (productRepository.existsBySlugAndIdNot(normalized, id)) {
            throw new AppException(ErrorCode.PRODUCT_SLUG_ALREADY_EXISTS);
        }
        return normalized;
    }

    private Set<Long> resolveCategorySubtreeIds(String categorySlug) {
        if (categorySlug == null || categorySlug.isBlank()) {
            return Collections.emptySet();
        }
        List<Category> allCategories = categoryRepository.findAllWithParentOrderByIdAsc();
        Optional<Category> rootOpt = allCategories.stream()
                .filter(c -> categorySlug.trim().equalsIgnoreCase(c.getSlug()))
                .findFirst();
        if (rootOpt.isEmpty()) {
            return Collections.emptySet();
        }

        Map<Long, List<Long>> childrenMap = new HashMap<>();
        for (Category cat : allCategories) {
            if (cat.getParent() != null) {
                childrenMap.computeIfAbsent(cat.getParent().getId(), k -> new ArrayList<>()).add(cat.getId());
            }
        }

        Set<Long> result = new LinkedHashSet<>();
        Deque<Long> queue = new ArrayDeque<>();
        queue.add(rootOpt.get().getId());
        while (!queue.isEmpty()) {
            Long currentId = queue.poll();
            if (result.add(currentId)) {
                List<Long> childIds = childrenMap.get(currentId);
                if (childIds != null) {
                    queue.addAll(childIds);
                }
            }
        }
        return result;
    }

    private Sort resolveSort(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return Sort.by(Sort.Order.desc("isFeatured"), Sort.Order.desc("createdAt"));
        }
        return switch (sortBy.trim().toLowerCase(Locale.ROOT)) {
            case "bestseller" -> Sort.by(
                    Sort.Order.desc("isFeatured"),
                    Sort.Order.desc("soldCount"),
                    Sort.Order.desc("createdAt")
            );
            case "price_asc" -> Sort.by(Sort.Order.asc("basePrice"), Sort.Order.desc("createdAt"));
            case "price_desc" -> Sort.by(Sort.Order.desc("basePrice"), Sort.Order.desc("createdAt"));
            case "newest" -> Sort.by(Sort.Order.desc("createdAt"));
            default -> Sort.by(Sort.Order.desc("isFeatured"), Sort.Order.desc("createdAt"));
        };
    }

    private ProductResponseDTO toProductResponseDTO(Product product) {
        List<ProductVariantResponseDTO> variantDTOs = product.getVariants().stream()
                .map(v -> ProductVariantResponseDTO.builder()
                        .id(v.getId())
                        .sku(v.getSku())
                        .color(v.getColor())
                        .size(v.getSize())
                        .price(v.getPrice())
                        .stockQuantity(v.getStockQuantity())
                        .imageUrl(v.getImageUrl())
                        .build())
                .toList();

        List<ProductImageResponseDTO> imageDTOs = product.getImages().stream()
                .sorted(Comparator.comparingInt(img -> img.getDisplayOrder() != null ? img.getDisplayOrder() : 0))
                .map(img -> ProductImageResponseDTO.builder()
                        .id(img.getId())
                        .imageUrl(img.getImageUrl())
                        .publicId(img.getPublicId())
                        .isThumbnail(img.getIsThumbnail())
                        .displayOrder(img.getDisplayOrder())
                        .build())
                .toList();

        BigDecimal minPrice = variantDTOs.stream()
                .map(ProductVariantResponseDTO::getPrice)
                .min(BigDecimal::compareTo)
                .orElse(product.getBasePrice());
        BigDecimal maxPrice = variantDTOs.stream()
                .map(ProductVariantResponseDTO::getPrice)
                .max(BigDecimal::compareTo)
                .orElse(product.getBasePrice());
        boolean inStock = variantDTOs.stream()
                .anyMatch(v -> v.getStockQuantity() != null && v.getStockQuantity() > 0);

        ProductResponseDTO.CategorySummaryDTO categorySummary = null;
        if (product.getCategory() != null) {
            categorySummary = ProductResponseDTO.CategorySummaryDTO.builder()
                    .id(product.getCategory().getId())
                    .name(product.getCategory().getName())
                    .slug(product.getCategory().getSlug())
                    .build();
        }

        return ProductResponseDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .slug(product.getSlug())
                .description(product.getDescription())
                .material(product.getMaterial())
                .style(product.getStyle())
                .basePrice(product.getBasePrice())
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .inStock(inStock)
                .isActive(product.getIsActive())
                .isFeatured(product.getIsFeatured())
                .soldCount(product.getSoldCount())
                .category(categorySummary)
                .variants(variantDTOs)
                .images(imageDTOs)
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}

