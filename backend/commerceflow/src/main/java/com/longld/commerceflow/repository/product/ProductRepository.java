package com.longld.commerceflow.repository.product;

import com.longld.commerceflow.entity.product.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    Optional<Product> findBySlugAndIsActiveTrue(String slug);

    long countByIsActiveTrue();

    long countByIsActiveFalse();

    List<Product> findTop5ByOrderByCreatedAtDesc();

    @Query("SELECT DISTINCT p.style FROM Product p WHERE p.isActive = true AND p.style IS NOT NULL AND p.style <> '' ORDER BY p.style ASC")
    List<String> findDistinctActiveStyles();

    @Query("SELECT DISTINCT p.material FROM Product p WHERE p.isActive = true AND p.material IS NOT NULL AND p.material <> '' ORDER BY p.material ASC")
    List<String> findDistinctActiveMaterials();

    @Query("SELECT MIN(v.price), MAX(v.price) FROM ProductVariant v WHERE v.product.isActive = true")
    List<Object[]> findActivePriceRange();
}

