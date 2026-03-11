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
        if (repo.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email deja utilise : " + request.getEmail());
        }
        Utilisateur user = Utilisateur.builder()
            .nom(request.getNom())
            .email(request.getEmail())
            .motDePasse(request.getMotDePasse())
            .role(request.getRole() != null ? request.getRole() : Utilisateur.Role.AGENT)
            .build();
        return toResponse(repo.save(user));
    }

    public UtilisateurResponse create(UtilisateurRequest request) {
        if (repo.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email deja utilise : " + request.getEmail());
        }
        Utilisateur user = Utilisateur.builder()
            .nom(request.getNom())
            .email(request.getEmail())
            .motDePasse(request.getMotDePasse())
            .role(request.getRole())
            .build();
        return toResponse(repo.save(user));
    }

    public UtilisateurResponse update(Long id, UtilisateurRequest request) {
        Utilisateur user = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Utilisateur", id));
        user.setNom(request.getNom());
        user.setEmail(request.getEmail());
        user.setRole(request.getRole());
        if (request.getMotDePasse() != null && !request.getMotDePasse().isBlank()) {
            user.setMotDePasse(request.getMotDePasse());
        }
        return toResponse(repo.save(user));
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("Utilisateur", id);
        repo.deleteById(id);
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
