package com.hotel.manager.controller;

import com.hotel.manager.dto.*;
import com.hotel.manager.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/agent")
@PreAuthorize("hasRole('AGENT')")
@RequiredArgsConstructor
public class AgentController {

    private final AffectationService affectationService;
    private final TacheService tacheService;

    @GetMapping("/planning")
    public ResponseEntity<List<AffectationResponse>> getPlanning(Principal principal) {
        return ResponseEntity.ok(affectationService.findByAgentEmail(principal.getName()));
    }

    @PatchMapping("/taches/{id}/statut")
    public ResponseEntity<TacheResponse> updateStatut(
            @PathVariable Long id,
            @Valid @RequestBody StatutUpdateRequest req) {
        return ResponseEntity.ok(tacheService.updateStatut(id, req.getStatut()));
    }
}
