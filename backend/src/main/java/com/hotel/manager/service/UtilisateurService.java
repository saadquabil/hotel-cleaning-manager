package com.hotel.manager.service;

import com.hotel.manager.dto.*;
import com.hotel.manager.entity.*;
import com.hotel.manager.exception.*;
import com.hotel.manager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

// ── Utilisateur Service ───────────────────────────────────────
@Service
@RequiredArgsConstructor
@Transactional
public class UtilisateurService {

    private final UtilisateurRepository repo;
    private final PasswordEncoder passwordEncoder;

    public List<UtilisateurResponse> findAll() {
        return repo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<UtilisateurResponse> findAgents() {
        return repo.findByRole(Utilisateur.Role.AGENT).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public UtilisateurResponse findById(Long id) {
        return toResponse(repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id)));
    }

    public UtilisateurResponse findByEmail(String email) {
        return toResponse(repo.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("Utilisateur non trouve: " + email)));
    }

    public UtilisateurResponse register(RegisterRequest request) {
        String email = normalizeEmail(request.getEmail());
        if (repo.existsByEmail(email)) {
            throw new BadRequestException("Email deja utilise : " + email);
        }
        validatePassword(request.getMotDePasse(), true);
        Utilisateur user = Utilisateur.builder()
            .nom(request.getNom())
            .email(email)
            .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
            .role(request.getRole() != null ? request.getRole() : Utilisateur.Role.AGENT)
            .build();
        return toResponse(repo.save(user));
    }

    public UtilisateurResponse create(UtilisateurRequest request) {
        String email = normalizeEmail(request.getEmail());
        if (repo.existsByEmail(email)) {
            throw new BadRequestException("Email deja utilise : " + email);
        }
        validatePassword(request.getMotDePasse(), true);
        Utilisateur user = Utilisateur.builder()
            .nom(request.getNom())
            .email(email)
            .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
            .role(request.getRole())
            .build();
        return toResponse(repo.save(user));
    }

    public UtilisateurResponse update(Long id, UtilisateurRequest request) {
        Utilisateur user = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        String email = normalizeEmail(request.getEmail());
        if (repo.existsByEmail(email) && !email.equalsIgnoreCase(user.getEmail())) {
            throw new BadRequestException("Email deja utilise : " + email);
        }
        if (user.getRole() == Utilisateur.Role.ADMIN
            && request.getRole() != Utilisateur.Role.ADMIN
            && repo.countByRole(Utilisateur.Role.ADMIN) <= 1) {
            throw new BadRequestException("Impossible de retirer le role du dernier administrateur");
        }
        user.setNom(request.getNom());
        user.setEmail(email);
        user.setRole(request.getRole());
        validatePassword(request.getMotDePasse(), false);
        if (request.getMotDePasse() != null && !request.getMotDePasse().isBlank()) {
            user.setMotDePasse(passwordEncoder.encode(request.getMotDePasse()));
        }
        return toResponse(repo.save(user));
    }

    public void delete(Long id) {
        Utilisateur user = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        if (user.getRole() == Utilisateur.Role.ADMIN) {
            throw new BadRequestException("Suppression interdite: un administrateur est protege");
        }
        repo.delete(user);
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    private void validatePassword(String motDePasse, boolean required) {
        if (required && (motDePasse == null || motDePasse.isBlank())) {
            throw new BadRequestException("Mot de passe obligatoire");
        }
        if (motDePasse != null && !motDePasse.isBlank() && motDePasse.length() < 4) {
            throw new BadRequestException("Mot de passe: minimum 4 caracteres");
        }
    }

    public UtilisateurResponse toResponse(Utilisateur u) {
        UtilisateurResponse r = new UtilisateurResponse();
        r.setId(u.getId());
        r.setNom(u.getNom());
        r.setEmail(u.getEmail());
        r.setRole(u.getRole().name());
        r.setCreatedAt(u.getCreatedAt());
        return r;
    }
}
