package com.hotel.manager.controller;

import com.hotel.manager.dto.*;
import com.hotel.manager.security.JwtUtils;
import com.hotel.manager.service.UtilisateurService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final UtilisateurService utilisateurService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getMotDePasse())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        UtilisateurResponse user = utilisateurService.findByEmail(userDetails.getUsername());
        return ResponseEntity.ok(new AuthResponse(jwt, user.getId(), user.getNom(), user.getEmail(), user.getRole()));
    }

    // L'inscription publique est désactivée.
    // Seul l'admin peut créer des comptes via POST /api/admin/utilisateurs
}
