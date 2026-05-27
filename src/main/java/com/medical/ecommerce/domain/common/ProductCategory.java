package com.medical.ecommerce.domain.common;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.util.Arrays;

public enum ProductCategory {
    GENERAL("General"),
    PERSONAL_CARE("Personal Care"),
    BABY_CARE("Baby Care"),
    HOME_MEDICAL("Home Medical"),
    PRESCRIPTION_MEDICINE("Prescription Medicine"),
    OTC_MEDICINE("OTC Medicine"),
    WELLNESS("Wellness"),
    FIRST_AID("First Aid");

    private final String displayName;

    ProductCategory(String displayName) {
        this.displayName = displayName;
    }

    @JsonValue
    public String getDisplayName() {
        return displayName;
    }

    @JsonCreator
    public static ProductCategory fromValue(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        String normalized = normalize(value);
        return Arrays.stream(values())
                .filter(category -> normalize(category.name()).equals(normalized)
                        || normalize(category.displayName).equals(normalized))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("Invalid product category: " + value));
    }

    private static String normalize(String value) {
        return value.trim().replace("-", "_").replace(" ", "_").toUpperCase();
    }
}
