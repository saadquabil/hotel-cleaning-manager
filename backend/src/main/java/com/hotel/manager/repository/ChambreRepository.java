package com.hotel.manager.repository;

import com.hotel.manager.entity.Chambre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChambreRepository extends JpaRepository<Chambre, Long> {
    boolean existsByNumero(String numero);
    boolean existsByNumeroAndIdNot(String numero, Long id);
    List<Chambre> findByEtat(Chambre.EtatChambre etat);
    List<Chambre> findByEtage(Integer etage);
}
