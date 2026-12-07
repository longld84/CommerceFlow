package com.longld.commerceflow.common;

import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Utility methods for generating URL-safe slugs and normalizing display strings.
 */
public final class SlugUtils {

    private static final Pattern NON_LATIN = Pattern.compile("[^\\w-]");
    private static final Pattern WHITESPACE = Pattern.compile("[\\s]+");
    private static final Pattern MULTIPLE_HYPHENS = Pattern.compile("-{2,}");
    private static final Pattern COMBINING_DIACRITICAL_MARKS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");

    private SlugUtils() {
    }

    /**
     * Converts an arbitrary string (including Vietnamese diacritics) into a URL-friendly lowercase slug.
     */
    public static String toSlug(String input) {
        if (input == null || input.isBlank()) {
            return "";
        }

        String replaced = input.trim()
                .replace('đ', 'd')
                .replace('Đ', 'D');

        String normalized = Normalizer.normalize(replaced, Normalizer.Form.NFD);
        String withoutDiacritics = COMBINING_DIACRITICAL_MARKS.matcher(normalized).replaceAll("");
        String hyphenated = WHITESPACE.matcher(withoutDiacritics).replaceAll("-");
        String cleaned = NON_LATIN.matcher(hyphenated.toLowerCase(Locale.ROOT)).replaceAll("");
        String collapsed = MULTIPLE_HYPHENS.matcher(cleaned).replaceAll("-");

        return collapsed.replaceAll("^-+|-+$", "");
    }

    /**
     * Normalizes whitespace and converts words to Title Case (e.g., "  gỗ sồi  " -> "Gỗ Sồi").
     */
    public static String toTitleCase(String input) {
        if (input == null || input.isBlank()) {
            return null;
        }

        String[] words = input.trim().replaceAll("\\s+", " ").split(" ");
        StringBuilder result = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            String word = words[i];
            if (word.isEmpty()) {
                continue;
            }
            if (i > 0) {
                result.append(' ');
            }
            String lower = word.toLowerCase(Locale.forLanguageTag("vi"));
            result.append(Character.toUpperCase(lower.charAt(0)));
            if (lower.length() > 1) {
                result.append(lower.substring(1));
            }
        }
        return result.toString();
    }
}

