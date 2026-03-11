package com.hotel.manager.controller;

import com.hotel.manager.dto.*;
import com.hotel.manager.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/supervisor")
@PreAuthorize("hasRole('SUPERVISEUR')")
@RequiredArgsConstructor
public class SupervisorController {

    private final TacheService tacheService;
    private final AffectationService affectationService;
    private final ChambreService chambreService;
    private final UtilisateurService utilisateurService;

    @GetMapping("/taches")
    public ResponseEntity<List<TacheResponse>> getTaches() {
        return ResponseEntity.ok(tacheService.findAll());
    }

    @PostMapping("/taches")
    public ResponseEntity<TacheResponse> createTache(@Valid @RequestBody TacheRequest req) {
        return ResponseEntity.status(201).body(tacheService.create(req));
    }

    @GetMapping("/affectations")
    public ResponseEntity<List<AffectationResponse>> getAffectations() {
        return ResponseEntity.ok(affectationService.findAll());
    }

    @PostMapping("/affectations")
    public ResponseEntity<AffectationResponse> createAffectation(@Valid @RequestBody AffectationRequest req) {
        return ResponseEntity.status(201).body(affectationService.create(req));
    }

    @GetMapping("/chambres")
    public ResponseEntity<List<ChambreResponse>> getChambres() {
        return ResponseEntity.ok(chambreService.findAll());
    }

    @GetMapping("/agents")
    public ResponseEntity<List<UtilisateurResponse>> getAgents() {
        return ResponseEntity.ok(utilisateurService.findAgents());
    }
}
