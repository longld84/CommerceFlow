package com.longld.commerceflow.common;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class SlugUtilsTest {

    @Test
    @DisplayName("toSlug converts Vietnamese diacritics and special characters cleanly")
    void toSlug_VietnameseText_ReturnsCleanSlug() {
        assertEquals("den-ban-bac-au-nordic", SlugUtils.toSlug("Đèn Bàn Bắc Âu - Nordic"));
        assertEquals("ghe-go-soi-tu-nhien-2026", SlugUtils.toSlug("  Ghế   Gỗ Sồi Tự Nhiên (2026)! "));
        assertEquals("", SlugUtils.toSlug("   "));
        assertEquals("", SlugUtils.toSlug(null));
    }

    @Test
    @DisplayName("toTitleCase normalizes whitespace and capitalizes each word")
    void toTitleCase_MixedCaseAndSpaces_ReturnsTitleCase() {
        assertEquals("Gỗ Sồi", SlugUtils.toTitleCase("  gỗ   sồi  "));
        assertEquals("Nordic", SlugUtils.toTitleCase("nordic"));
        assertEquals("Gốm Bát Tràng", SlugUtils.toTitleCase("GỐM BÁT TRÀNG"));
        assertNull(SlugUtils.toTitleCase("   "));
        assertNull(SlugUtils.toTitleCase(null));
    }
}

