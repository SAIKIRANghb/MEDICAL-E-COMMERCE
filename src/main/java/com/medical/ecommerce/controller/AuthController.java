package com.medical.ecommerce.controller;

import com.medical.ecommerce.dto.AuthRequestDto;
import com.medical.ecommerce.dto.AuthResponseDto;
import com.medical.ecommerce.service.UserService;
import com.medical.ecommerce.util.JwtTokenProvider;
import com.medical.ecommerce.domain.user.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final JwtTokenProvider tokenProvider;

    @PostMapping("/register")
    public ResponseEntity<AuthResponseDto> register(@Valid @RequestBody AuthRequestDto request) {
        User user = userService.registerUser(request.getEmail(), request.getPassword(), request.getName());
        String token = tokenProvider.createToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new AuthResponseDto(token));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(@Valid @RequestBody AuthRequestDto request) {
        User user = userService.authenticate(request.getEmail(), request.getPassword());
        String token = tokenProvider.createToken(user.getEmail(), user.getRole().name());
        return ResponseEntity.ok(new AuthResponseDto(token));
    }
}
