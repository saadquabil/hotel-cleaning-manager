package com.hotel.manager.service;

import com.hotel.manager.dto.ChambreRequest;
import com.hotel.manager.dto.ChambreResponse;
import com.hotel.manager.entity.Chambre;
import com.hotel.manager.exception.BadRequestException;
import com.hotel.manager.exception.ResourceNotFoundException;
import com.hotel.manager.repository.ChambreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ChambreService {

    private final ChambreRepository repo;

    public List<ChambreResponse> findAll() {
        return repo.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public ChambreResponse findById(Long id) {
        return toResponse(findOrThrow(id));
    }

    public ChambreResponse create(ChambreRequest request) {
        if (repo.existsByNumero(request.getNumero())) {
            throw new BadRequestException("Chambre " + request.getNumero() + " existe deja");
        }
        Chambre chambre = Chambre.builder()
            .numero(request.getNumero())
            .etage(request.getEtage())
            .type(request.getType())
            .etat(request.getEtat() != null ? request.getEtat() : Chambre.EtatChambre.PROPRE)
            .build();
        return toResponse(repo.save(chambre));
    }

    public ChambreResponse update(Long id, ChambreRequest request) {
        Chambre chambre = findOrThrow(id);
        if (repo.existsByNumeroAndIdNot(request.getNumero(), id)) {
            throw new BadRequestException("Le numero de chambre " + request.getNumero() + " est deja utilise");
        }
        chambre.setNumero(request.getNumero());
        chambre.setEtage(request.getEtage());
        chambre.setType(request.getType());
        if (request.getEtat() != null) chambre.setEtat(request.getEtat());
        return toResponse(repo.save(chambre));
    }

    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("Chambre", id);
        repo.deleteById(id);
    }

    public Chambre findOrThrow(Long id) {
        return repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Chambre", id));
    }

    public ChambreResponse toResponse(Chambre c) {
        ChambreResponse r = new ChambreResponse();
        r.setId(c.getId());
        r.setNumero(c.getNumero());
        r.setEtage(c.getEtage());
        r.setType(c.getType().name());
        r.setEtat(c.getEtat().name());
        return r;
    }
}
