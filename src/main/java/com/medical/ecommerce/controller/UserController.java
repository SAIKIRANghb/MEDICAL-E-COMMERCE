package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.AddressDto;
import com.medical.ecommerce.dto.UserProfileDto;
import com.medical.ecommerce.service.AddressService;
import com.medical.ecommerce.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.medical.ecommerce.domain.user.User;
import java.util.List;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final AddressService addressService;

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserProfileDto> getCurrentUser() {
        User user = userService.getCurrentUser();
        return ResponseEntity.ok(new UserProfileDto(user));
    }

    @GetMapping("/addresses")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AddressDto>> listAddresses() {
        List<AddressDto> addresses = addressService.getAddressesForCurrentUser();
        return ResponseEntity.ok(addresses);
    }

    @PostMapping("/addresses")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AddressDto> addAddress(@Valid @RequestBody AddressDto addressDto) {
        AddressDto saved = addressService.addAddress(addressDto);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/addresses/{addressId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AddressDto> updateAddress(
            @PathVariable("addressId") Long addressId,
            @Valid @RequestBody AddressDto addressDto) {
        return ResponseEntity.ok(addressService.updateAddress(addressId, addressDto));
    }
}
