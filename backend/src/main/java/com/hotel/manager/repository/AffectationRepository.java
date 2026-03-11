package com.hotel.manager.repository;

import com.hotel.manager.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AffectationRepository extends JpaRepository<Affectation, Long> {

    @Query("SELECT a FROM Affectation a WHERE a.agent.email = :email ORDER BY a.dateAffectation DESC")
    List<Affectation> findByAgentEmail(@Param("email") String email);

    List<Affectation> findAllByOrderByDateAffectationDesc();
}
