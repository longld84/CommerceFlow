package com.longld.commerceflow.repository.product;

import com.longld.commerceflow.entity.product.ProductVariant;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    boolean existsBySku(String sku);

    boolean existsBySkuAndIdNot(String sku, Long id);

    Optional<ProductVariant> findBySku(String sku);

    long countByStockQuantityLessThanEqual(int threshold);

    @Query("SELECT v FROM ProductVariant v JOIN FETCH v.product WHERE v.stockQuantity <= :threshold ORDER BY v.stockQuantity ASC, v.id ASC")
    List<ProductVariant> findLowStockVariants(@Param("threshold") int threshold, Pageable pageable);
}

