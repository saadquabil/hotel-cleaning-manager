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
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final ChambreService chambreService;
    private final UtilisateurService utilisateurService;

    @GetMapping("/chambres")
    public ResponseEntity<List<ChambreResponse>> getChambres() {
        return ResponseEntity.ok(chambreService.findAll());
    }

    @PostMapping("/chambres")
    public ResponseEntity<ChambreResponse> createChambre(@Valid @RequestBody ChambreRequest req) {
        return ResponseEntity.status(201).body(chambreService.create(req));
    }

    @PutMapping("/chambres/{id}")
    public ResponseEntity<ChambreResponse> updateChambre(@PathVariable Long id, @Valid @RequestBody ChambreRequest req) {
        return ResponseEntity.ok(chambreService.update(id, req));
    }

    @DeleteMapping("/chambres/{id}")
    public ResponseEntity<Void> deleteChambre(@PathVariable Long id) {
        chambreService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/utilisateurs")
    public ResponseEntity<List<UtilisateurResponse>> getUtilisateurs() {
        return ResponseEntity.ok(utilisateurService.findAll());
    }

    @PostMapping("/utilisateurs")
    public ResponseEntity<UtilisateurResponse> createUser(@Valid @RequestBody UtilisateurRequest req) {
        return ResponseEntity.status(201).body(utilisateurService.create(req));
    }

    @PutMapping("/utilisateurs/{id}")
    public ResponseEntity<UtilisateurResponse> updateUser(@PathVariable Long id, @Valid @RequestBody UtilisateurRequest req) {
        return ResponseEntity.ok(utilisateurService.update(id, req));
    }

    @DeleteMapping("/utilisateurs/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        utilisateurService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
