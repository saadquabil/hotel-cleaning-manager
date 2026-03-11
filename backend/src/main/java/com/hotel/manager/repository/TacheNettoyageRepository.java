package com.hotel.manager.repository;

import com.hotel.manager.entity.TacheNettoyage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TacheNettoyageRepository extends JpaRepository<TacheNettoyage, Long> {
    List<TacheNettoyage> findByChambreId(Long chambreId);
    List<TacheNettoyage> findByStatut(TacheNettoyage.StatutTache statut);
}
