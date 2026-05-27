package com.medical.ecommerce.validation;

import com.medical.ecommerce.domain.payment.PaymentMethod;
import com.medical.ecommerce.dto.PaymentRequestDto;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValidPaymentInfoValidator implements ConstraintValidator<ValidPaymentInfo, PaymentRequestDto> {

    @Override
    public boolean isValid(PaymentRequestDto value, ConstraintValidatorContext context) {
        if (value == null || value.getMethod() == null) {
            return true;
        }

        return value.getMethod() == PaymentMethod.STRIPE
                || value.getMethod() == PaymentMethod.RAZORPAY;
    }
}
