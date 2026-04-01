package com.hotel.manager.service;

import com.hotel.manager.dto.TacheRequest;
import com.hotel.manager.dto.TacheResponse;
import com.hotel.manager.entity.Chambre;
import com.hotel.manager.entity.TacheNettoyage;
import com.hotel.manager.exception.BadRequestException;
import com.hotel.manager.exception.ResourceNotFoundException;
import com.hotel.manager.repository.TacheNettoyageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TacheService {

    private final TacheNettoyageRepository repo;
    private final ChambreService chambreService;

    public List<TacheResponse> findAll() {
        return repo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public TacheResponse create(TacheRequest request) {
        Chambre chambre = chambreService.findOrThrow(request.getChambreId());
        TacheNettoyage tache = TacheNettoyage.builder()
            .date(request.getDate())
            .typeTache(request.getTypeTache())
            .statut(TacheNettoyage.StatutTache.PLANIFIEE)
            .chambre(chambre)
            .build();
        chambre.setEtat(Chambre.EtatChambre.SALE);
        return toResponse(repo.save(tache));
    }

    public TacheResponse updateStatut(Long id, String statut) {
        TacheNettoyage tache = repo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tache", id));
        TacheNettoyage.StatutTache nouveau;
        try {
            nouveau = TacheNettoyage.StatutTache.valueOf(statut.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Statut invalide: " + statut);
        }
        validateTransition(tache.getStatut(), nouveau);
        tache.setStatut(nouveau);
        Chambre chambre = tache.getChambre();
        switch (nouveau) {
            case EN_COURS -> chambre.setEtat(Chambre.EtatChambre.EN_COURS);
            case TERMINEE -> chambre.setEtat(Chambre.EtatChambre.PROPRE);
            case PLANIFIEE -> chambre.setEtat(Chambre.EtatChambre.SALE);
            case ANNULEE   -> chambre.setEtat(Chambre.EtatChambre.PROPRE);
        }
        return toResponse(repo.save(tache));
    }

    private void validateTransition(TacheNettoyage.StatutTache actuel, TacheNettoyage.StatutTache nouveau) {
        if (actuel == nouveau) return;

        boolean autorisee = switch (actuel) {
            case PLANIFIEE -> nouveau == TacheNettoyage.StatutTache.EN_COURS
                || nouveau == TacheNettoyage.StatutTache.ANNULEE;
            case EN_COURS -> nouveau == TacheNettoyage.StatutTache.TERMINEE
                || nouveau == TacheNettoyage.StatutTache.ANNULEE;
            case TERMINEE, ANNULEE -> false;
        };

        if (!autorisee) {
            throw new BadRequestException("Transition de statut invalide: " + actuel + " -> " + nouveau);
        }
    }

    public TacheResponse toResponse(TacheNettoyage t) {
        TacheResponse r = new TacheResponse();
        r.setId(t.getId());
        r.setDate(t.getDate());
        r.setTypeTache(t.getTypeTache().name());
        r.setStatut(t.getStatut().name());
        r.setChambreId(t.getChambre().getId());
        r.setChambreNumero(t.getChambre().getNumero());
        r.setChambreEtage(t.getChambre().getEtage());
        return r;
    }
}
