package com.hotel.manager.service;

import com.hotel.manager.dto.AffectationRequest;
import com.hotel.manager.dto.AffectationResponse;
import com.hotel.manager.entity.*;
import com.hotel.manager.exception.*;
import com.hotel.manager.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AffectationService {

    private final AffectationRepository repo;
    private final UtilisateurRepository utilisateurRepo;
    private final ChambreRepository chambreRepo;
    private final TacheNettoyageRepository tacheRepo;

    public AffectationResponse create(AffectationRequest request) {
        Utilisateur agent = utilisateurRepo.findById(request.getAgentId())
            .orElseThrow(() -> new ResourceNotFoundException("Agent", request.getAgentId()));
        if (agent.getRole() != Utilisateur.Role.AGENT) {
            throw new BadRequestException("L'utilisateur doit avoir le role AGENT");
        }
        TacheNettoyage tache = tacheRepo.findById(request.getTacheId())
            .orElseThrow(() -> new ResourceNotFoundException("Tache", request.getTacheId()));

        // La chambre est automatiquement déduite de la tâche sélectionnée
        Affectation a = Affectation.builder()
            .dateAffectation(request.getDateAffectation())
            .commentaire(request.getCommentaire())
            .agent(agent)
            .chambre(tache.getChambre())
            .tache(tache)
            .build();
        return toResponse(repo.save(a));
    }

    public List<AffectationResponse> findAll() {
        return repo.findAllByOrderByDateAffectationDesc().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<AffectationResponse> findByAgentEmail(String email) {
        return repo.findByAgentEmail(email).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public AffectationResponse toResponse(Affectation a) {
        AffectationResponse r = new AffectationResponse();
        r.setId(a.getId());
        r.setDateAffectation(a.getDateAffectation());
        r.setCommentaire(a.getCommentaire());
        r.setAgentId(a.getAgent().getId());
        r.setAgentNom(a.getAgent().getNom());
        r.setAgentEmail(a.getAgent().getEmail());
        r.setChambreId(a.getChambre().getId());
        r.setChambreNumero(a.getChambre().getNumero());
        r.setChambreEtage(a.getChambre().getEtage());
        r.setEtatChambre(a.getChambre().getEtat().name());
        r.setTacheId(a.getTache().getId());
        r.setTypeTache(a.getTache().getTypeTache().name());
        r.setStatutTache(a.getTache().getStatut().name());
        return r;
    }
}
