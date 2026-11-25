package com.longld.commerceflow.dto.auth.request;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class GoogleLoginRequestDTOTest {

    private Validator validator;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @Test
    @DisplayName("Valid idToken passes validation with 0 violations")
    void validIdToken_ShouldPassValidation() {
        GoogleLoginRequestDTO dto = new GoogleLoginRequestDTO("valid.google.idToken");

        Set<ConstraintViolation<GoogleLoginRequestDTO>> violations = validator.validate(dto);

        assertThat(violations).isEmpty();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {"   ", "\t", "\n"})
    @DisplayName("Blank or null idToken violates @NotBlank constraint")
    void blankOrNullIdToken_ShouldFailValidation(String invalidToken) {
        GoogleLoginRequestDTO dto = new GoogleLoginRequestDTO(invalidToken);

        Set<ConstraintViolation<GoogleLoginRequestDTO>> violations = validator.validate(dto);

        assertThat(violations).isNotEmpty();
        assertThat(violations)
                .extracting(ConstraintViolation::getMessage)
                .contains("Google ID Token không được để trống");
    }
}

