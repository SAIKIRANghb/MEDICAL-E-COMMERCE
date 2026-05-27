package com.medical.ecommerce.validation;

import com.medical.ecommerce.dto.AddressDto;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValidAddressValidator implements ConstraintValidator<ValidAddress, AddressDto> {

    private static final int MAX_TEXT_LENGTH = 120;

    @Override
    public boolean isValid(AddressDto value, ConstraintValidatorContext context) {
        if (value == null) {
            return true;
        }

        return hasText(value.getLine1())
                && hasText(value.getCity())
                && hasText(value.getState())
                && hasText(value.getCountry())
                && isValidZip(value.getZip())
                && isReasonableLength(value.getLine1())
                && isReasonableLength(value.getCity())
                && isReasonableLength(value.getState())
                && isReasonableLength(value.getCountry());
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private boolean isValidZip(String zip) {
        return zip != null && zip.matches("^[A-Za-z0-9][A-Za-z0-9\\-\\s]{2,15}$");
    }

    private boolean isReasonableLength(String value) {
        return value != null && value.length() <= MAX_TEXT_LENGTH;
    }
}
