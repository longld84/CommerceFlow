package com.longld.commerceflow.repository.product.specification;

import com.longld.commerceflow.entity.product.Product;
import com.longld.commerceflow.entity.product.ProductVariant;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public final class ProductSpecification {

    private ProductSpecification() {
    }

    public static Specification<Product> buildAdminFilter(
            String keyword,
            Long categoryId,
            Boolean isActive
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (isActive != null) {
                predicates.add(cb.equal(root.get("isActive"), isActive));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("material")), pattern),
                        cb.like(cb.lower(root.get("style")), pattern)
                ));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }

    public static Specification<Product> buildPublicFilter(
            String keyword,
            Collection<Long> categoryIds,
            String material,
            String style,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean isFeatured
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Always enforce isActive = true on public storefront queries
            predicates.add(cb.isTrue(root.get("isActive")));

            if (isFeatured != null) {
                predicates.add(cb.equal(root.get("isFeatured"), isFeatured));
            }

            if (categoryIds != null && !categoryIds.isEmpty()) {
                predicates.add(root.get("category").get("id").in(categoryIds));
            }

            if (material != null && !material.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("material")), material.trim().toLowerCase()));
            }

            if (style != null && !style.isBlank()) {
                predicates.add(cb.equal(cb.lower(root.get("style")), style.trim().toLowerCase()));
            }

            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("description")), pattern),
                        cb.like(cb.lower(root.get("material")), pattern),
                        cb.like(cb.lower(root.get("style")), pattern)
                ));
            }

            if (minPrice != null || maxPrice != null) {
                Subquery<Long> variantSubquery = query.subquery(Long.class);
                Root<ProductVariant> variantRoot = variantSubquery.from(ProductVariant.class);
                List<Predicate> variantPredicates = new ArrayList<>();
                variantPredicates.add(cb.equal(variantRoot.get("product"), root));
                if (minPrice != null) {
                    variantPredicates.add(cb.greaterThanOrEqualTo(variantRoot.get("price"), minPrice));
                }
                if (maxPrice != null) {
                    variantPredicates.add(cb.lessThanOrEqualTo(variantRoot.get("price"), maxPrice));
                }
                variantSubquery.select(variantRoot.get("id"))
                        .where(variantPredicates.toArray(new Predicate[0]));
                predicates.add(cb.exists(variantSubquery));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}

